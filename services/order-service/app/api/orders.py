from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.order import OrderCreate, OrderResponse
from app import models
from app.api import deps
from app.services.product_client import ProductService
from typing import List
from decimal import Decimal
from uuid import UUID

router = APIRouter()

@router.post("", response_model=OrderResponse)
async def create_order(
    order_in: OrderCreate,
    db: Session = Depends(get_db),
    user_id: str = Depends(deps.get_current_user_id)
):
    total_price = Decimal("0.0")
    order_items_data = []

    # Validate items and calculate total
    for item in order_in.items:
        # Check product Service
        product_data = await ProductService.get_product(str(item.product_id))
        if not product_data:
             raise HTTPException(
                status_code=400,
                detail=f"Product {item.product_id} not found or service unavailable"
            )
        
        # Check stock
        if product_data["stock"] < item.quantity:
             raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for product {product_data['name']}"
            )
        
        # Add to total
        price = Decimal(str(product_data["price"]))
        total_price += price * item.quantity
        
        order_items_data.append({
            "product_id": item.product_id,
            "quantity": item.quantity,
            "unit_price": price
        })
    
    # Create Order
    order = models.Order(
        user_id=UUID(user_id),
        total_price=total_price,
        status="created"
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    
    # Create Items
    for i in order_items_data:
        db_item = models.OrderItem(
            order_id=order.id,
            product_id=i["product_id"],
            quantity=i["quantity"],
            unit_price=i["unit_price"]
        )
        db.add(db_item)
    
    db.commit()
    db.refresh(order)
    return order

@router.get("", response_model=List[OrderResponse])
def get_orders(
    db: Session = Depends(get_db),
    user_id: str = Depends(deps.get_current_user_id)
):
    orders = db.query(models.Order).filter(models.Order.user_id == UUID(user_id)).all()
    return orders

@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: UUID,
    db: Session = Depends(get_db),
    payload: dict = Depends(deps.get_current_user_payload)
):
    user_id = payload.get("sub")
    role = payload.get("role")
    
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if str(order.user_id) != user_id and role != "admin":
         raise HTTPException(status_code=403, detail="Not authorized to view this order")
         
    return order
