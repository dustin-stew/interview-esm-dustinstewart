from typing import List

import pandas as pd
from fastapi import APIRouter, Depends, HTTPException, status

from esm_fullstack_challenge.db import DB
from esm_fullstack_challenge.models import AutoGenModels
from esm_fullstack_challenge.dependencies import get_db
from esm_fullstack_challenge.routers.utils import (
    get_route_list_function,
    get_route_id_function,
)


races_router = APIRouter()

table_model = AutoGenModels['races']

# Route to get race by id
get_race = get_route_id_function('races', table_model)
races_router.add_api_route(
    '/{id}', get_race,
    methods=["GET"], response_model=table_model,
)

# Route to get a list of races
get_races = get_route_list_function('races', table_model)
races_router.add_api_route(
    '', get_races,
    methods=["GET"], response_model=List[table_model],
)


@races_router.get('/{id}/circuit')
def get_race_circuit(id: int, db: DB = Depends(get_db)):
    """Get circuit details for a given race."""
    query = """
        SELECT c.*
        FROM circuits c
        JOIN races r ON r.circuit_id = c.id
        WHERE r.id = ?
    """
    with db.get_connection() as conn:
        df = pd.read_sql_query(query, conn, params=(id,))
    if df.empty:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f'Circuit not found for race id={id}',
        )
    return df.to_dict(orient='records')[0]


@races_router.get('/{id}/drivers')
def get_race_drivers(id: int, db: DB = Depends(get_db)):
    """Get all drivers who participated in a given race, with their result info."""
    query = """
        SELECT
            d.id,
            d.code,
            d.forename,
            d.surname,
            d.nationality,
            r.grid,
            r.position,
            r.position_order,
            r.points,
            r.laps,
            r.time,
            r.fastest_lap_time,
            s.status
        FROM results r
        JOIN drivers d ON d.id = r.driver_id
        JOIN status s ON s.id = r.status_id
        WHERE r.race_id = ?
        ORDER BY r.position_order ASC
    """
    with db.get_connection() as conn:
        df = pd.read_sql_query(query, conn, params=(id,))
    return df.to_dict(orient='records')


@races_router.get('/{id}/constructors')
def get_race_constructors(id: int, db: DB = Depends(get_db)):
    """Get all constructors who participated in a given race, with aggregated results."""
    query = """
        SELECT
            c.id,
            c.name,
            c.nationality,
            SUM(r.points) as total_points,
            COUNT(r.id) as num_drivers,
            MIN(r.position_order) as best_finish
        FROM results r
        JOIN constructors c ON c.id = r.constructor_id
        WHERE r.race_id = ?
        GROUP BY c.id, c.name, c.nationality
        ORDER BY total_points DESC
    """
    with db.get_connection() as conn:
        df = pd.read_sql_query(query, conn, params=(id,))
    return df.to_dict(orient='records')
