import pandas as pd
from fastapi import APIRouter, Depends

from esm_fullstack_challenge.db import DB, query_builder
from esm_fullstack_challenge.dependencies import get_db, CommonQueryParams


dashboard_router = APIRouter()

_DRIVER_COLS = ['id', 'full_name', 'nationality', 'dob', 'age', 'url']

_QUERIES = {
    'wins': (
        "with cte as ("
        " select d.id, d.forename || ' ' || d.surname as full_name,"
        " d.nationality, d.dob, date() - date(dob) as age, d.url"
        " from drivers d"
        " join results r on d.id = r.driver_id"
        " join status s on r.status_id = s.id"
        " where s.status = 'Finished' and r.position_order = 1"
        ") select *, count(*) as number_of_wins from cte"
    ),
    'podiums': (
        "with cte as ("
        " select d.id, d.forename || ' ' || d.surname as full_name,"
        " d.nationality, d.dob, date() - date(dob) as age, d.url"
        " from drivers d"
        " join results r on d.id = r.driver_id"
        " where r.position_order in (1, 2, 3)"
        ") select *, count(*) as number_of_podiums from cte"
    ),
    'championships': (
        "with last_race as ("
        " select year, max(id) as last_race_id from races group by year"
        "), cte as ("
        " select d.id, d.forename || ' ' || d.surname as full_name,"
        " d.nationality, d.dob, date() - date(d.dob) as age, d.url"
        " from driver_standings ds"
        " join last_race lr on ds.race_id = lr.last_race_id"
        " join drivers d on ds.driver_id = d.id"
        " where ds.position = 1"
        ") select *, count(*) as number_of_championships from cte"
    ),
}


def _leaderboard(key: str, cqp: CommonQueryParams, db: DB) -> list:
    """run a leaderboard query and return results."""
    stat_col = f'number_of_{key}'
    query_str = query_builder(
        custom_select=_QUERIES[key],
        order_by=cqp.order_by or [(stat_col, 'desc')],
        limit=cqp.limit,
        offset=cqp.offset,
        filter_by=cqp.filter_by,
        group_by=_DRIVER_COLS,
    )
    with db.get_connection() as conn:
        return list(pd.read_sql_query(query_str, conn).to_dict(orient='records'))


@dashboard_router.get("/top_drivers_by_wins")
def get_top_drivers_by_wins(cqp: CommonQueryParams = Depends(CommonQueryParams), db: DB = Depends(get_db)) -> list:
    """top drivers by race wins."""
    return _leaderboard('wins', cqp, db)


@dashboard_router.get("/top_drivers_by_podiums")
def get_top_drivers_by_podiums(cqp: CommonQueryParams = Depends(CommonQueryParams), db: DB = Depends(get_db)) -> list:
    """top drivers by podium finishes (positions 1-3)."""
    return _leaderboard('podiums', cqp, db)


@dashboard_router.get("/top_drivers_by_championships")
def get_top_drivers_by_championships(cqp: CommonQueryParams = Depends(CommonQueryParams), db: DB = Depends(get_db)) -> list:
    """top drivers by championship seasons won."""
    return _leaderboard('championships', cqp, db)
