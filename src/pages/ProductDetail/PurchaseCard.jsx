import React from "react";
import styled from "styled-components";
import { colors } from "../../styles/global";
import { useDispatch } from "react-redux";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import StoreOutlinedIcon from "@mui/icons-material/StoreOutlined";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import { addToCart } from "../../store/cartSlice";
import { toggleWishlist } from "../../store/wishlistSlice";

const Card = styled.div`
  background: #fff;
  border: 1.5px solid ${colors.border};
  border-radius: 20px; padding: 24px;
  position: sticky; top: 80px;
`;

const PriceLabel = styled.p`font-size: 12px; color: ${colors.gray}; margin-bottom: 4px;`;

const Price = styled.h2`
  font-size: 32px; font-weight: 800;
  color: ${colors.dark}; margin-bottom: 20px;
`;

const BtnRow = styled.div`display: flex; gap: 10px; margin-bottom: 16px;`;

const AddToCartBtn = styled.button`
  flex: 1;
  display: flex; align-items: center; justify-content: center; gap: 8px;
  background: ${({ disabled }) => disabled ? colors.gray : colors.dark};
  color: #fff;
  border: none; border-radius: 14px; padding: 14px;
  font-size: 14px; font-weight: 700; cursor: ${({ disabled }) => disabled ? "not-allowed" : "pointer"};
  font-family: 'Inter', sans-serif; transition: all 0.2s;
  &:hover { ${({ disabled }) => !disabled && "background: #1e293b; transform: translateY(-1px);"} }
`;

const WishBtn = styled.button`
  width: 48px; height: 48px;
  background: #fff; border: 1.5px solid ${colors.border};
  border-radius: 14px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; flex-shrink: 0; transition: all 0.2s;
  svg { font-size: 20px; color: ${({ wished }) => wished ? "#ef4444" : "#aaa"}; }
  &:hover { border-color: #ef4444; }
`;

const DeliveryRow = styled.div`display: grid; grid-template-columns: 1fr 1fr; gap: 10px;`;

const DeliveryItem = styled.div`
  display: flex; align-items: flex-start; gap: 8px;
  svg { color: ${colors.gray}; font-size: 18px; flex-shrink: 0; margin-top: 1px; }
`;

const DeliveryTitle = styled.p`font-size: 12px; font-weight: 600; color: ${colors.dark};`;
const DeliveryDesc = styled.p`font-size: 11px; color: ${colors.gray};`;

const t = {
  priceLabel: { uz: "Narxi", ru: "Цена", en: "Price" },
  addToCart: { uz: "Savatchaga qo'shish", ru: "В корзину", en: "Add to cart" },
  outOfStock: { uz: "Sotuvda yo'q", ru: "Нет в наличии", en: "Out of stock" },
  deliveryTitle: { uz: "Yetkazib berish", ru: "Доставка", en: "Delivery" },
  deliveryDesc: { uz: "Toshkent bo'ylab 1 kun ichida", ru: "По Ташкенту в течение 1 дня", en: "Within Tashkent in 1 day" },
  pickupTitle: { uz: "Do'kondan olish", ru: "Самовывоз", en: "Store pickup" },
  pickupDesc: { uz: "Bugun tayyor", ru: "Готово сегодня", en: "Ready today" },
};

export default function PurchaseCard({ product, lang, wished, onWish }) {
  const dispatch = useDispatch();
  const inStock = product.stock > 0;

  const handleAddToCart = () => {
    if (!inStock) return;
    dispatch(addToCart({ ...product, qty: 1, cartId: product.id }));
  };

  const handleWish = () => {
    dispatch(toggleWishlist(product));
    onWish?.();
  };

  return (
    <Card>
      <PriceLabel>{t.priceLabel[lang]}</PriceLabel>
      <Price>{product.price.toLocaleString()} so'm</Price>

      <BtnRow>
        <AddToCartBtn disabled={!inStock} onClick={handleAddToCart}>
          <ShoppingCartOutlinedIcon sx={{ fontSize: 18 }} />
          {inStock ? t.addToCart[lang] : t.outOfStock[lang]}
        </AddToCartBtn>
        <WishBtn wished={wished} onClick={handleWish}>
          {wished ? <FavoriteIcon /> : <FavoriteBorderIcon />}
        </WishBtn>
      </BtnRow>

      <DeliveryRow>
        <DeliveryItem>
          <LocalShippingOutlinedIcon />
          <div>
            <DeliveryTitle>{t.deliveryTitle[lang]}</DeliveryTitle>
            <DeliveryDesc>{t.deliveryDesc[lang]}</DeliveryDesc>
          </div>
        </DeliveryItem>
        <DeliveryItem>
          <StoreOutlinedIcon />
          <div>
            <DeliveryTitle>{t.pickupTitle[lang]}</DeliveryTitle>
            <DeliveryDesc>{t.pickupDesc[lang]}</DeliveryDesc>
          </div>
        </DeliveryItem>
      </DeliveryRow>
    </Card>
  );
}
