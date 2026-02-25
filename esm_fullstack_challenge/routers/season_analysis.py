import pandas as pd
from fastapi import APIRouter, Depends

from esm_fullstack_challenge.db import DB
from esm_fullstack_challenge.dependencies import get_db


season_analysis_router = APIRouter()


@season_analysis_router.get("/seasons")
def get_seasons(db: DB = Depends(get_db)) -> list:
    """distinct season years, descending."""
    with db.get_connection() as conn:
        df = pd.read_sql_query(
            "select distinct year from races order by year desc;",
            conn
        )
        return list(df.to_dict(orient='records'))


@season_analysis_router.get("/{year}")
def get_season_analysis(year: int, db: DB = Depends(get_db)) -> list:
    """all race results for every driver in a given season."""
    query_str = (
        "select\n"
        "    r.id          as race_id,\n"
        "    r.round,\n"
        "    r.name        as race_name,\n"
        "    res.driver_id,\n"
        "    d.forename || ' ' || d.surname as full_name,\n"
        "    res.position_order,\n"
        "    res.constructor_id,\n"
        "    c.name        as constructor_name,\n"
        "    q.position    as qualifying_position\n"
        "from races r\n"
        "join results res on r.id = res.race_id\n"
        "join drivers d on res.driver_id = d.id\n"
        "join constructors c on res.constructor_id = c.id\n"
        "left join qualifying q on q.race_id = r.id and q.driver_id = res.driver_id\n"
        f"where r.year = {year}\n"
        "order by res.driver_id, r.round;"
    )
    with db.get_connection() as conn:
        df = pd.read_sql_query(query_str, conn)
        return list(df.to_dict(orient='records'))
