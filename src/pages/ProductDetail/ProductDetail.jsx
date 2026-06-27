import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { colors } from "../../styles/global";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import Gallery from "./Gallery";
import ProductInfo from "./ProductInfo";
import PurchaseCard from "./PurchaseCard";
import ProductTabs from "./ProductTabs";
import SimilarProducts from "./SimilarProducts";
import { fetchProductById, fetchProducts } from "../../api/billz";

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

const TopSection = styled.div`
  background: #fff;
  border-bottom: 1px solid ${colors.border};
  padding: 0 0 32px;
`;

const TopGrid = styled.div`
  display: grid;
  grid-template-columns: 400px 1fr 340px;
  gap: 32px; align-items: start;
  @media(max-width: 1100px) { grid-template-columns: 1fr 1fr; }
  @media(max-width: 768px) { grid-template-columns: 1fr; }
`;

const BottomSection = styled.div`padding: 40px 0;`;

const BottomGrid = styled.div`
  display: grid; grid-template-columns: 1fr 340px; gap: 32px; align-items: start;
  @media(max-width: 900px) { grid-template-columns: 1fr; }
`;

const CenterMsg = styled.div`
  padding: 100px 0; text-align: center; color: ${colors.gray}; font-size: 14px;
`;

export default function ProductDetail() {
  const { i18n } = useTranslation();
  const lang = i18n.language?.split("-")[0] || "uz";
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const productFromState = location.state?.product || null;

  const [product, setProduct] = useState(productFromState);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [loading, setLoading] = useState(!productFromState);
  const [error, setError] = useState(null);
  const [wished, setWished] = useState(false);

  useEffect(() => {
    let cancelled = false;

    // Agar productni navigatsiya orqali (Catalog/Home'dan bosilganda) allaqachon
    // olgan bo'lsak, qayta so'rov yubormaymiz - faqat shu ma'lumotni ishlatamiz.
    // Aks holda (masalan to'g'ridan-to'g'ri link orqali kirilganda) API'dan so'raymiz.
    const loadProduct = productFromState
      ? Promise.resolve(productFromState)
      : fetchProductById(id);

    if (!productFromState) {
      setLoading(true);
      setError(null);
    }

    loadProduct
      .then((p) => {
        if (cancelled) return;
        setProduct(p);
        // O'xshash mahsulotlar: shu nom asosida qidiramiz (masalan "16 Pro")
        const baseName = p.name.split(" ").slice(0, 2).join(" ");
        return fetchProducts({ search: baseName, limit: 8 });
      })
      .then((res) => {
        if (cancelled || !res) return;
        setSimilarProducts(res.products.filter((sp) => sp.id !== id).slice(0, 4));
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
  }, [id]);

  if (loading) {
    return (
      <PageWrap>
        <div className="container">
          <CenterMsg>Yuklanmoqda...</CenterMsg>
        </div>
      </PageWrap>
    );
  }

  if (error || !product) {
    return (
      <PageWrap>
        <div className="container">
          <CenterMsg>
            {error ? `Xatolik: ${error}` : "Mahsulot topilmadi"}
          </CenterMsg>
        </div>
      </PageWrap>
    );
  }

  return (
    <PageWrap>
      <div className="container">
        <Breadcrumb>
          <BreadItem onClick={() => navigate("/")}>
            {lang === "uz" ? "Asosiy sahifa" : lang === "ru" ? "Главная" : "Home"}
          </BreadItem>
          <NavigateNextIcon sx={{ fontSize: 16 }} />
          <BreadItem onClick={() => navigate("/catalog")}>
            {lang === "uz" ? "Katalog" : lang === "ru" ? "Каталог" : "Catalog"}
          </BreadItem>
          <NavigateNextIcon sx={{ fontSize: 16 }} />
          <BreadItem className="active">{product.name}</BreadItem>
        </Breadcrumb>
      </div>

      <TopSection>
        <div className="container">
          <TopGrid>
            <Gallery image={product.img} name={product.name} />
            <ProductInfo product={product} lang={lang} />
            <PurchaseCard
              product={product}
              lang={lang}
              wished={wished}
              onWish={() => setWished(!wished)}
            />
          </TopGrid>
        </div>
      </TopSection>

      <div className="container">
        <BottomSection>
          <BottomGrid>
            <ProductTabs product={product} lang={lang} />
            <SimilarProducts products={similarProducts} lang={lang} />
          </BottomGrid>
        </BottomSection>
      </div>
    </PageWrap>
  );
}