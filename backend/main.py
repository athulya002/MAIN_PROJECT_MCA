from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, submissions, admin, report

app = FastAPI(title="Plagora API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(submissions.router)
app.include_router(admin.router)
app.include_router(report.router)

@app.get("/")
def root():
    return {"message": "Plagora API running"}