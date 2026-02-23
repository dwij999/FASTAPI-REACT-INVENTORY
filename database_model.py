from sqlalchemy import Integer,String,Float,Column
from sqlalchemy.ext.declarative import declarative_base


Base=declarative_base()
# Think of Base as the foundation that connects your Python class to a database table.


class Product(Base):

     #this model will map to a table 
     __tablename__="products"

     
     id=Column(Integer,primary_key=True,index=True)
     name=Column(String)
     price=Column(Float)
     description=Column(String)
     quantity=Column(Integer) 






