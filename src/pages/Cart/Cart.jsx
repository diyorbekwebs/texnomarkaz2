import React from "react";
import styled from "styled-components";
import { colors } from "../../styles/global";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  removeFromCart,
  increaseQty,
  decreaseQty,
  clearCart,
} from "../../store/cartSlice";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
// import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";

const PageWrap = styled.div`background: #f8fafc; min-height: 100vh; padding-bottom: 60px;`;

const Breadcrumb = styled.nav`
  padding: 14px 0; display: flex; align-items: center;
  gap: 6px; font-size: 13px; color: ${colors.gray};
`;

const BreadItem = styled.span`
  cursor: pointer; transition: color 0.2s;
  &:hover { color: ${colors.primary}; }
  &.active { color: ${colors.dark}; font-weight: 500; }
`;

const TopBar = styled.div`
  background: #fff; border-bottom: 1px solid ${colors.border}; padding: 16px 0;
`;

const TitleRow = styled.div`display: flex; align-items: center; gap: 10px;`;

const PageTitle = styled.h1`
  font-size: clamp(18px, 3vw, 24px); font-weight: 800; color: ${colors.dark};
`;

const ItemCount = styled.span`
  background: ${colors.primary}; color: #fff;
  font-size: 12px; font-weight: 700;
  padding: 3px 9px; border-radius: 20px;
`;

const Layout = styled.div`
  display: grid; grid-template-columns: 1fr 320px; gap: 24px;
  margin-top: 24px; align-items: start;
  @media(max-width: 900px) { grid-template-columns: 1fr; }
`;

const ItemsList = styled.div`display: flex; flex-direction: column; gap: 12px;`;

const Item = styled.div`
  display: flex; gap: 14px; padding: 16px;
  background: #fff; border: 1.5px solid ${colors.border};
  border-radius: 14px; align-items: center;
`;

const ImgBox = styled.div`
  width: 80px; height: 80px; background: ${colors.grayLight};
  border-radius: 10px; display: flex; align-items: center; justify-content: center;
  flex-shrink: 0; padding: 8px;
  img { width: 100%; height: 100%; object-fit: contain; }
`;

const Info = styled.div`flex: 1; min-width: 0;`;
const Name = styled.p`font-size: 14px; font-weight: 600; color: ${colors.dark}; margin-bottom: 4px;`;
const Brand = styled.p`font-size: 12px; color: ${colors.gray}; margin-bottom: 8px;`;
const Price = styled.p`font-size: 15px; font-weight: 700; color: ${colors.primary};`;

const QtyBox = styled.div`
  display: flex; align-items: center; gap: 10px;
  border: 1.5px solid ${colors.border}; border-radius: 10px; padding: 4px 8px;
`;

const QtyBtn = styled.button`
  width: 24px; height: 24px; border: none; background: transparent;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; color: ${colors.dark};
  &:hover { color: ${colors.primary}; }
  &:disabled { color: #ccc; cursor: not-allowed; }
`;

const QtyValue = styled.span`font-size: 14px; font-weight: 600; min-width: 16px; text-align: center;`;

const RemoveBtn = styled.button`
  width: 36px; height: 36px; flex-shrink: 0;
  background: #fef2f2; border: none; border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all 0.2s;
  svg { font-size: 18px; color: #ef4444; }
  &:hover { background: #ef4444; svg { color: #fff; } }
`;

const SummaryCard = styled.div`
  background: #fff; border: 1.5px solid ${colors.border};
  border-radius: 16px; padding: 20px; position: sticky; top: 80px;
`;

const SummaryTitle = styled.h3`font-size: 15px; font-weight: 700; color: ${colors.dark}; margin-bottom: 16px;`;

const SummaryRow = styled.div`
  display: flex; justify-content: space-between;
  font-size: 13px; color: ${colors.gray}; margin-bottom: 10px;
`;

const TotalRow = styled.div`
  display: flex; justify-content: space-between;
  font-size: 18px; font-weight: 800; color: ${colors.dark};
  padding-top: 14px; margin-top: 6px; border-top: 1px solid ${colors.border};
`;

const CheckoutBtn = styled.button`
  width: 100%; margin-top: 18px;
  background: ${colors.dark}; color: #fff; border: none;
  border-radius: 14px; padding: 14px; font-size: 14px; font-weight: 700;
  cursor: pointer; font-family: 'Inter', sans-serif; transition: all 0.2s;
  &:hover { background: #1e293b; }
`;

const ClearBtn = styled.button`
  width: 100%; margin-top: 10px; background: transparent;
  border: none; color: ${colors.gray}; font-size: 12px; cursor: pointer;
  &:hover { color: #ef4444; }
`;

const EmptyWrap = styled.div`
  text-align: center; padding: 80px 20px;
`;
const EmptyIcon = styled.div`font-size: 56px; margin-bottom: 16px; opacity: 0.4;`;
const EmptyText = styled.p`font-size: 16px; font-weight: 600; color: ${colors.dark}; margin-bottom: 6px;`;
const EmptyDesc = styled.p`font-size: 13px; color: ${colors.gray}; margin-bottom: 20px;`;
const ShopBtn = styled.button`
  background: ${colors.primary}; color: #fff; border: none;
  border-radius: 12px; padding: 12px 24px; font-size: 14px; font-weight: 700;
  cursor: pointer; font-family: 'Inter', sans-serif;
`;

const t = {
  cart: { uz: "Savatcha", ru: "Корзина", en: "Cart" },
  home: { uz: "Asosiy sahifa", ru: "Главная", en: "Home" },
  emptyTitle: { uz: "Savatchangiz bo'sh", ru: "Ваша корзина пуста", en: "Your cart is empty" },
  emptyDesc: { uz: "Mahsulot qo'shish uchun katalogga o'ting", ru: "Перейдите в каталог, чтобы добавить товар", en: "Go to catalog to add products" },
  goCatalog: { uz: "Katalogga o'tish", ru: "В каталог", en: "Go to catalog" },
  subtotal: { uz: "Mahsulotlar", ru: "Товары", en: "Items" },
  total: { uz: "Jami", ru: "Итого", en: "Total" },
  checkout: { uz: "Buyurtmani rasmiylashtirish", ru: "Оформить заказ", en: "Checkout" },
  clear: { uz: "Savatchani tozalash", ru: "Очистить корзину", en: "Clear cart" },
};

export default function Cart() {
  const { i18n } = useTranslation();
  const lang = i18n.language?.split("-")[0] || "uz";
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const items = useSelector((state) => state.cart.items);

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  if (items.length === 0) {
    return (
      <PageWrap>
        <div className="container">
          <EmptyWrap>
            <EmptyIcon>🛒</EmptyIcon>
            <EmptyText>{t.emptyTitle[lang]}</EmptyText>
            <EmptyDesc>{t.emptyDesc[lang]}</EmptyDesc>
            <ShopBtn onClick={() => navigate("/catalog")}>{t.goCatalog[lang]}</ShopBtn>
          </EmptyWrap>
        </div>
      </PageWrap>
    );
  }

  return (
    <PageWrap>
      <div className="container">
        <Breadcrumb>
          <BreadItem onClick={() => navigate("/")}>{t.home[lang]}</BreadItem>
          <NavigateNextIcon sx={{ fontSize: 16 }} />
          <BreadItem className="active">{t.cart[lang]}</BreadItem>
        </Breadcrumb>
      </div>

      <TopBar>
        <div className="container">
          <TitleRow>
            <PageTitle>{t.cart[lang]}</PageTitle>
            <ItemCount>{items.length}</ItemCount>
          </TitleRow>
        </div>
      </TopBar>

      <div className="container">
        <Layout>
          <ItemsList>
            {items.map((item) => (
              <Item key={item.cartId}>
                <ImgBox>
                  <img src={item.img} alt={item.name} />
                </ImgBox>
                <Info>
                  <Name>{item.name}</Name>
                  <Brand>{item.brand}</Brand>
                  <Price>{item.price.toLocaleString()} so'm</Price>
                </Info>
                <QtyBox>
                  <QtyBtn
                    disabled={item.qty <= 1}
                    onClick={() => dispatch(decreaseQty(item.cartId))}
                  >
                    <RemoveIcon sx={{ fontSize: 16 }} />
                  </QtyBtn>
                  <QtyValue>{item.qty}</QtyValue>
                  <QtyBtn onClick={() => dispatch(increaseQty(item.cartId))}>
                    <AddIcon sx={{ fontSize: 16 }} />
                  </QtyBtn>
                </QtyBox>
                <RemoveBtn onClick={() => dispatch(removeFromCart(item.cartId))}>
                  delete
                </RemoveBtn>
              </Item>
            ))}
          </ItemsList>

          <SummaryCard>
            <SummaryTitle>
              <ShoppingCartOutlinedIcon sx={{ fontSize: 18, verticalAlign: "middle", marginRight: 1 }} />
            </SummaryTitle>
            <SummaryRow>
              <span>{t.subtotal[lang]}</span>
              <span>{total.toLocaleString()} so'm</span>
            </SummaryRow>
            <TotalRow>
              <span>{t.total[lang]}</span>
              <span>{total.toLocaleString()} so'm</span>
            </TotalRow>
            <CheckoutBtn>{t.checkout[lang]}</CheckoutBtn>
            <ClearBtn onClick={() => dispatch(clearCart())}>{t.clear[lang]}</ClearBtn>
          </SummaryCard>
        </Layout>
      </div>
    </PageWrap>
  );
}
