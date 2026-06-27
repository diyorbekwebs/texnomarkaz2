// src/components/products/Products.jsx
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { colors } from "../../styles/global";
import { useTranslation } from "react-i18next";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../../api/billz";
import { addToCart } from "../../store/cartSlice";
import { toggleWishlist } from "../../store/wishlistSlice";

const Section = styled.section`
  padding: 60px 0;
  background: #fff;
`;

const SectionTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32px;
`;

const SectionTitle = styled.h2`
  font-size: clamp(20px, 3vw, 26px);
  font-weight: 700;
  color: ${colors.dark};
  display: flex;
  align-items: center;
  gap: 8px;
`;

const SeeAll = styled.a`
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  font-weight: 600;
  color: ${colors.primary};
  text-decoration: none;
  cursor: pointer;
  &:hover {
    gap: 8px;
    transition: gap 0.2s;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
  @media (max-width: 600px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
`;

const Card = styled.div`
  background: #fff;
  border: 1.5px solid ${colors.border};
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.25s;
  cursor: pointer;
  &:hover {
    border-color: ${colors.primary};
    box-shadow: 0 8px 32px rgba(37, 99, 235, 0.1);
    transform: translateY(-4px);
  }
`;

const CardImg = styled.div`
  background: ${colors.grayLight};
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  height: 180px;
  position: relative;
  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
`;

const WishBtn = styled.button`
  position: absolute;
  top: 10px;
  right: 10px;
  background: #fff;
  border: 1px solid ${colors.border};
  border-radius: 8px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  &:hover {
    border-color: #ef4444;
    color: #ef4444;
  }
  svg {
    font-size: 16px;
    color: #999;
  }
`;

const CardBody = styled.div`
  padding: 14px;
`;

const CardName = styled.p`
  font-size: 14px;
  font-weight: 600;
  color: ${colors.dark};
  margin-bottom: 4px;
  line-height: 1.4;
`;

const CardDesc = styled.p`
  font-size: 12px;
  color: ${colors.gray};
  margin-bottom: 12px;
`;

const CardPriceRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const CardPrice = styled.span`
  font-size: 15px;
  font-weight: 700;
  color: ${colors.dark};
`;

const CartBtn = styled.button`
  background: ${colors.primaryLight};
  border: none;
  border-radius: 8px;
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;
  svg {
    font-size: 17px;
    color: ${colors.primary};
  }
  &:hover {
    background: ${colors.primary};
    svg {
      color: #fff;
    }
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const StateMsg = styled.div`
  grid-column: 1 / -1;
  text-align: center; padding: 40px 0;
  color: ${colors.gray}; font-size: 14px;
`;

const t = {
  title: { uz: "Mashhur mahsulotlar 🔥", ru: "Популярные товары 🔥", en: "Popular Products 🔥" },
  seeAll: { uz: "Barchasini ko'rish", ru: "Смотреть все", en: "See all" },
  loading: { uz: "Yuklanmoqda...", ru: "Загрузка...", en: "Loading..." },
  error: { uz: "Mahsulotlarni yuklashda xato", ru: "Ошибка загрузки товаров", en: "Failed to load products" },
};

export default function Products() {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const lang = i18n.language?.split("-")[0] || "uz";
  const wishlistItems = useSelector((state) => state.wishlist.items);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchProducts({ search: "Pro", limit: 6 })
      .then(({ products }) => {
        if (!cancelled) setProducts(products);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const isWished = (id) => wishlistItems.some((i) => i.id === id);

  return (
    <Section>
      <div className="container">
        <SectionTop>
          <SectionTitle>{t.title[lang]}</SectionTitle>
          <SeeAll onClick={() => navigate("/catalog")}>
            {t.seeAll[lang]} <ArrowForwardIcon sx={{ fontSize: 16 }} />
          </SeeAll>
        </SectionTop>
        <Grid>
          {loading && <StateMsg>{t.loading[lang]}</StateMsg>}
          {error && !loading && <StateMsg>{t.error[lang]}: {error}</StateMsg>}
          {!loading && !error && products.map((p) => (
            <Card key={p.id} onClick={() => navigate(`/product/${p.id}`, { state: { product: p } })}>
              <CardImg>
                <WishBtn
                  onClick={(e) => {
                    e.stopPropagation();
                    dispatch(toggleWishlist(p));
                  }}
                >
                  {isWished(p.id) ? (
                    <FavoriteIcon sx={{ color: "#ef4444 !important" }} />
                  ) : (
                    <FavoriteBorderIcon />
                  )}
                </WishBtn>
                <img src={p.img} alt={p.name} />
              </CardImg>
              <CardBody>
                <CardName>{p.name}</CardName>
                <CardDesc>{p.memory ? `${p.memory} · ${p.condition || ""}` : p.brand}</CardDesc>
                <CardPriceRow>
                  <div>
                    <CardPrice>{p.price.toLocaleString()} so'm</CardPrice>
                  </div>
                  <CartBtn
                    disabled={p.stock <= 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      dispatch(addToCart({ ...p, cartId: p.id, qty: 1 }));
                    }}
                  >
                    <ShoppingCartOutlinedIcon />
                  </CartBtn>
                </CardPriceRow>
              </CardBody>
            </Card>
          ))}
        </Grid>
      </div>
    </Section>
  );
}