from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.routers.health import router as health_router
from backend.app.routers.lots import router as lots_router
from backend.app.routers.prediction import router as prediction_router
from backend.app.routers.sem import router as sem_router


def create_app() -> FastAPI:
    app = FastAPI(
        title="Cathode Calcination Decision Support API",
        version="1.0.0",
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.include_router(health_router)
    app.include_router(sem_router)
    app.include_router(lots_router)
    app.include_router(prediction_router)
    return app


app = create_app()
