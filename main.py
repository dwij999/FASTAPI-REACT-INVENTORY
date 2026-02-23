from fastapi import Depends,FastAPI
from models import Product
from database import session,engine
import database_model 
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware


app=FastAPI()

# CORS middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

database_model.Base.metadata.create_all(bind=session().get_bind())


@app.get("/")
def greet():
     return "Hello, World!"

products=[Product(id=1,name="Laptop",price=999.99,description="A high-performance laptop",quantity=10),
          Product(id=2,name="Smartphone",price=499.99,description="A powerful smartphone",quantity=20),
          Product(id=3,name="Headphones",price=199.99,description="Noise-cancelling headphones",quantity=15)]


def get_db():
     db=session()
     try:
          yield db
     finally:
          db.close()



@app.get("/products")
def get_all_products(db:Session=Depends(get_db)):
     db_products=db.query(database_model.Product).all()
     return db_products



@app.post("/products")
def add_product_to_list(product:Product,db:Session=Depends(get_db)):
     db.add(database_model.Product(**product.model_dump()))
     db.commit()



@app.get("/product/{id}")
def get_product_by_id(id:int, db:Session=Depends(get_db)):
     db_product=db.query(database_model.Product).filter(database_model.Product.id==id).first()
     if db_product:
          return db_product
     return {"message":"Product not found"}
 

@app.post("/product")
def add_product(product:Product,db:Session=Depends(get_db)):
     db.add(database_model.Product(**product.model_dump()))
     db.commit()
     return product


@app.put("/product/{id}")
def update_product(id:int, product:Product,db:Session=Depends(get_db)):
     db_product=db.query(database_model.Product).filter(database_model.Product.id==id).first()
     if db_product:
          db_product.name=product.name
          db_product.price=product.price     
          db_product.description=product.description
          db_product.quantity=product.quantity
          db.commit() #save changes permanently
          return product
     return {"message":"Product not found"}



@app.delete("/product/{id}")
def delete_product(id:int,product:Product,db:Session=Depends(get_db)):
     db_product=db.query(database_model.Product).filter(database_model.Product.id==id).first()
     if db_product:
          db.delete(db_product)
          db.commit()
              
          return {"message":"Product deleted"}
     return {"message":"Product not found"}
