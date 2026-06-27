import React from "react";
import styled from "styled-components";
import { colors } from "../../styles/global";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import BatteryChargingFullOutlinedIcon from "@mui/icons-material/BatteryChargingFullOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";

const Wrap = styled.div``;

const Title = styled.h1`
  font-size: clamp(24px, 3vw, 36px);
  font-weight: 800; color: ${colors.dark};
  line-height: 1.2; margin-bottom: 8px;
`;

const SKU = styled.p`font-size: 13px; color: ${colors.gray}; margin-bottom: 20px;`;

const InfoGrid = styled.div`
  display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
  margin-bottom: 24px;
`;

const InfoCard = styled.div`
  display: flex; align-items: flex-start; gap: 10px;
  padding: 14px; background: ${colors.grayLight};
  border-radius: 12px;
  svg { color: ${colors.primary}; font-size: 20px; flex-shrink: 0; margin-top: 1px; }
`;

const InfoLabel = styled.p`font-size: 11px; color: ${colors.gray}; margin-bottom: 2px;`;
const InfoValue = styled.p`font-size: 14px; font-weight: 700; color: ${colors.dark};`;

const Badge = styled.span`
  display: inline-flex; align-items: center; gap: 6px;
  background: ${({ instock }) => instock ? "#dcfce7" : "#fee2e2"};
  color: ${({ instock }) => instock ? "#16a34a" : "#dc2626"};
  font-size: 12px; font-weight: 700;
  padding: 6px 12px; border-radius: 8px;
  margin-bottom: 20px;
`;

const t = {
  inStock: { uz: "Sotuvda mavjud", ru: "В наличии", en: "In stock" },
  outStock: { uz: "Sotuvda mavjud emas", ru: "Нет в наличии", en: "Out of stock" },
  memory: { uz: "Xotira", ru: "Память", en: "Memory" },
  condition: { uz: "Holati", ru: "Состояние", en: "Condition" },
  battery: { uz: "Batareya holati", ru: "Состояние батареи", en: "Battery health" },
  region: { uz: "Region", ru: "Регион", en: "Region" },
};

export default function ProductInfo({ product, lang }) {
  const hasMemory = !!product.memory;
  const hasCondition = !!product.condition;
  const hasBattery = !!product.batteryHealth;
  const hasRegion = !!product.region;

  return (
    <Wrap>
      <Title>{product.name}</Title>
      <SKU>SKU: {product.sku} {product.barcode ? `· ${product.barcode}` : ""}</SKU>

      <Badge instock={product.stock > 0}>
        <VerifiedOutlinedIcon sx={{ fontSize: 16 }} />
        {product.stock > 0 ? t.inStock[lang] : t.outStock[lang]}
      </Badge>

      <InfoGrid>
        {hasMemory && (
          <InfoCard>
            <Inventory2OutlinedIcon />
            <div>
              <InfoLabel>{t.memory[lang]}</InfoLabel>
              <InfoValue>{product.memory}</InfoValue>
            </div>
          </InfoCard>
        )}
        {hasBattery && (
          <InfoCard>
            <BatteryChargingFullOutlinedIcon />
            <div>
              <InfoLabel>{t.battery[lang]}</InfoLabel>
              <InfoValue>{product.batteryHealth}</InfoValue>
            </div>
          </InfoCard>
        )}
        {hasCondition && (
          <InfoCard>
            <VerifiedOutlinedIcon />
            <div>
              <InfoLabel>{t.condition[lang]}</InfoLabel>
              <InfoValue>{product.condition}</InfoValue>
            </div>
          </InfoCard>
        )}
        {hasRegion && (
          <InfoCard>
            <PublicOutlinedIcon />
            <div>
              <InfoLabel>{t.region[lang]}</InfoLabel>
              <InfoValue>{product.region}</InfoValue>
            </div>
          </InfoCard>
        )}
      </InfoGrid>

      {product.description && (
        <p style={{ fontSize: 14, color: colors.gray, lineHeight: 1.7 }}>
          {product.description}
        </p>
      )}
    </Wrap>
  );
}
