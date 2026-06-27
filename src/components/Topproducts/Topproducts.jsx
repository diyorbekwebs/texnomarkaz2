import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { colors } from "../../styles/global";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { fetchProducts } from "../../api/billz";
import { addToCart } from "../../store/cartSlice";
import { toggleWishlist } from "../../store/wishlistSlice";

const Section = styled.section`padding: 60px 0; background: #fff;`;

const SectionTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
`;

const Title = styled.h2`
  font-size: clamp(18px, 3vw, 24px);
  font-weight: 700;
  color: ${colors.dark};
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
  transition: gap 0.2s;
  &:hover { gap: 8px; }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 14px;
  @media(max-width: 1100px) { grid-template-columns: repeat(4, 1fr); }
  @media(max-width: 768px) { grid-template-columns: repeat(3, 1fr); }
  @media(max-width: 480px) { grid-template-columns: repeat(2, 1fr); }
`;

const Card = styled.div`
  border: 1.5px solid ${colors.border};
  border-radius: 14px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.22s;
  background: #fff;
  &:hover {
    border-color: ${colors.primary};
    box-shadow: 0 6px 24px rgba(37,99,235,0.1);
    transform: translateY(-3px);
  }
`;

const ImgBox = styled.div`
  background: ${colors.grayLight};
  height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  padding: 12px;
  img { width: 100%; height: 100%; object-fit: contain; }
`;

const WishBtn = styled.button`
  position: absolute;
  top: 8px; right: 8px;
  width: 28px; height: 28px;
  background: #fff;
  border: 1px solid ${colors.border};
  border-radius: 7px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  svg { font-size: 14px; color: #aaa; }
  &:hover { border-color: #ef4444; svg { color: #ef4444; } }
`;

const Body = styled.div`padding: 10px`;

const Name = styled.p`
  font-size: 12px;
  font-weight: 600;
  color: ${colors.dark};
  margin-bottom: 4px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const Stock = styled.p`
  font-size: 11px;
  color: #10b981;
  margin-bottom: 6px;
  font-weight: 500;
`;

const PriceRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
`;

const PriceCol = styled.div``;

const Price = styled.p`
  font-size: 13px;
  font-weight: 700;
  color: ${colors.primary};
`;

const CartBtn = styled.button`
  width: 30px; height: 30px;
  background: ${colors.primaryLight};
  border: none;
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; flex-shrink: 0;
  transition: all 0.2s;
  svg { font-size: 15px; color: ${colors.primary}; }
  &:hover { background: ${colors.primary}; svg { color: #fff; } }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

const StateMsg = styled.div`
  grid-column: 1 / -1;
  text-align: center; padding: 40px 0;
  color: ${colors.gray}; font-size: 14px;
`;

const t = {
  title: { uz: "Yuqori mahsulotlar", ru: "Топ товары", en: "Top Products" },
  seeAll: { uz: "Barcha mahsulotlarni ko'rish", ru: "Смотреть все", en: "See all products" },
  stock: { uz: "mavjud", ru: "в наличии", en: "available" },
  noStock: { uz: "Mavjud emas", ru: "Нет в наличии", en: "Out of stock" },
  loading: { uz: "Yuklanmoqda...", ru: "Загрузка...", en: "Loading..." },
  error: { uz: "Mahsulotlarni yuklashda xato", ru: "Ошибка загрузки товаров", en: "Failed to load products" },
};

export default function TopProducts() {
  const { i18n } = useTranslation();
  const lang = i18n.language?.split("-")[0] || "uz";
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const wishlistItems = useSelector((state) => state.wishlist.items);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchProducts({ search: "16", limit: 12 })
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
          <Title>{t.title[lang]}</Title>
          <SeeAll onClick={() => navigate("/catalog")}>
            {t.seeAll[lang]} <ArrowForwardIcon sx={{ fontSize: 16 }} />
          </SeeAll>
        </SectionTop>
        <Grid>
          {loading && <StateMsg>{t.loading[lang]}</StateMsg>}
          {error && !loading && <StateMsg>{t.error[lang]}: {error}</StateMsg>}
          {!loading && !error && products.map((p) => (
            <Card key={p.id} onClick={() => navigate(`/product/${p.id}`, { state: { product: p } })}>
              <ImgBox>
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
              </ImgBox>
              <Body>
                <Name>{p.name}</Name>
                {p.stock > 0
                  ? <Stock>{t.stock[lang]}</Stock>
                  : <Stock style={{ color: "#ef4444" }}>{t.noStock[lang]}</Stock>
                }
                <PriceRow>
                  <PriceCol>
                    <Price>{p.price.toLocaleString()} so'm</Price>
                  </PriceCol>
                  <CartBtn
                    disabled={p.stock <= 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      dispatch(addToCart({ ...p, cartId: p.id, qty: 1 }));
                    }}
                  >
                    <ShoppingCartOutlinedIcon />
                  </CartBtn>
                </PriceRow>
              </Body>
            </Card>
          ))}
        </Grid>
      </div>
    </Section>
  );
}