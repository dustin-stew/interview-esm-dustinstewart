import sqlite3
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from esm_fullstack_challenge.db import DB
from esm_fullstack_challenge.models import AutoGenModels
from esm_fullstack_challenge.dependencies import get_db
from esm_fullstack_challenge.routers.utils import get_route_list_function, get_route_id_function


drivers_router = APIRouter()

table_model = AutoGenModels['drivers']

_FIELDS = ['driver_ref', 'number', 'code', 'forename', 'surname', 'dob', 'nationality', 'url']


class DriverInput(BaseModel):
    driver_ref: str
    number: str
    code: str
    forename: str
    surname: str
    dob: str
    nationality: str
    url: str


drivers_router.add_api_route(
    '', get_route_list_function('drivers', table_model),
    methods=["GET"], response_model=List[table_model],
)
drivers_router.add_api_route(
    '/{id}', get_route_id_function('drivers', table_model),
    methods=["GET"], response_model=table_model,
)


@drivers_router.post('', response_model=table_model, status_code=status.HTTP_201_CREATED)
def create_driver(driver: DriverInput, db: DB = Depends(get_db)):
    """create a new driver."""
    values = [getattr(driver, f) for f in _FIELDS]
    with db.get_connection() as conn:
        cur = conn.cursor()
        cur.execute(
            f"INSERT INTO drivers ({', '.join(_FIELDS)}) VALUES ({', '.join('?' * len(_FIELDS))})",
            values,
        )
        return table_model(id=cur.lastrowid, **driver.model_dump())


@drivers_router.put('/{id}', response_model=table_model)
def update_driver(id: int, driver: DriverInput, db: DB = Depends(get_db)):
    """update a driver by id."""
    values = [getattr(driver, f) for f in _FIELDS] + [id]
    with db.get_connection() as conn:
        cur = conn.cursor()
        cur.execute(
            f"UPDATE drivers SET {', '.join(f'{f} = ?' for f in _FIELDS)} WHERE id = ?",
            values,
        )
    return table_model(id=id, **driver.model_dump())


@drivers_router.delete('/{id}', response_model=table_model)
def delete_driver(id: int, db: DB = Depends(get_db)):
    """delete a driver by id."""
    with db.get_connection() as conn:
        conn.row_factory = sqlite3.Row
        cur = conn.cursor()
        cur.execute('SELECT * FROM drivers WHERE id = ?', (id,))
        row = cur.fetchone()
        if not row:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f'driver id={id} not found')
        cur.execute('DELETE FROM drivers WHERE id = ?', (id,))
    return table_model(**dict(row))
