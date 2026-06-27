import React, { useState } from "react";
import styled, { keyframes } from "styled-components";
import { colors } from "../../styles/global";

const fadeIn = keyframes`from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}`;

const TabsRow = styled.div`
  display: flex; gap: 0;
  border-bottom: 2px solid ${colors.border};
  margin-bottom: 24px; overflow-x: auto;
  &::-webkit-scrollbar { display: none; }
`;

const Tab = styled.button`
  padding: 12px 20px;
  font-size: 14px; font-weight: 600;
  color: ${({ active }) => active ? colors.primary : colors.gray};
  border: none;
  border-bottom: 2px solid ${({ active }) => active ? colors.primary : "transparent"};
  background: transparent; cursor: pointer;
  font-family: 'Inter', sans-serif;
  transition: all 0.2s; white-space: nowrap; margin-bottom: -2px;
  &:hover { color: ${colors.primary}; }
`;

const Content = styled.div`
  background: #fff; border-radius: 16px; padding: 28px;
  border: 1.5px solid ${colors.border};
  animation: ${fadeIn} 0.3s ease;
`;

const DescTitle = styled.h3`font-size: 20px; font-weight: 800; color: ${colors.dark}; margin-bottom: 12px;`;
const DescText = styled.p`font-size: 14px; color: ${colors.gray}; line-height: 1.8; margin-bottom: 20px;`;

const SpecGrid = styled.div`
  display: grid; grid-template-columns: 1fr 1fr; gap: 8px;
  @media(max-width: 600px) { grid-template-columns: 1fr; }
`;

const SpecRow = styled.div`
  display: flex; align-items: center; gap: 8px;
  padding: 10px 14px; background: ${colors.grayLight};
  border-radius: 10px; font-size: 13px; color: ${colors.dark};
`;

const t = {
  desc: { uz: "Umumiy ma'lumot", ru: "Описание", en: "Overview" },
  specs: { uz: "Xususiyatlari", ru: "Характеристики", en: "Specs" },
  delivery: { uz: "Yetkazib berish", ru: "Доставка", en: "Delivery" },
  payment: { uz: "To'lov", ru: "Оплата", en: "Payment" },
  noDesc: { uz: "Bu mahsulot uchun qo'shimcha ma'lumot kiritilmagan.", ru: "Дополнительная информация не указана.", en: "No additional description provided." },
  deliveryText: { uz: "Toshkent bo'ylab 1 kun ichida yetkazib beramiz. Viloyatlarga 2-3 kun.", ru: "По Ташкенту доставка в течение 1 дня. По регионам 2-3 дня.", en: "Delivery within Tashkent in 1 day. 2-3 days for other regions." },
  paymentText: { uz: "Naqd pul, bank kartasi, muddatli to'lov (3, 6, 12, 24 oy) imkoniyati mavjud.", ru: "Наличные, банковская карта, рассрочка (3, 6, 12, 24 мес).", en: "Cash, bank card, installments (3, 6, 12, 24 months) available." },
};

function buildSpecs(product) {
  const specs = [];
  if (product.memory) specs.push(`${product.memory} xotira`);
  if (product.condition) specs.push(`Holati: ${product.condition}`);
  if (product.batteryHealth) specs.push(`Batareya: ${product.batteryHealth}`);
  if (product.region) specs.push(`Region: ${product.region}`);
  if (product.box) specs.push(`Korobka: ${product.box}`);
  if (product.barcode) specs.push(`Barkod: ${product.barcode}`);
  return specs;
}

export default function ProductTabs({ product, lang }) {
  const [activeTab, setActiveTab] = useState("desc");
  const specs = buildSpecs(product);

  const tabs = [
    { key: "desc", label: t.desc[lang] },
    { key: "specs", label: t.specs[lang] },
    { key: "delivery", label: t.delivery[lang] },
    { key: "payment", label: t.payment[lang] },
  ];

  return (
    <div>
      <TabsRow>
        {tabs.map((tab) => (
          <Tab key={tab.key} active={activeTab === tab.key} onClick={() => setActiveTab(tab.key)}>
            {tab.label}
          </Tab>
        ))}
      </TabsRow>
      <Content key={activeTab}>
        {activeTab === "desc" && (
          <>
            <DescTitle>{product.name}</DescTitle>
            <DescText>{product.description || t.noDesc[lang]}</DescText>
            {specs.length > 0 && (
              <SpecGrid>
                {specs.map((s, i) => <SpecRow key={i}>✓ {s}</SpecRow>)}
              </SpecGrid>
            )}
          </>
        )}
        {activeTab === "specs" && (
          specs.length > 0 ? (
            <SpecGrid>
              {specs.map((s, i) => <SpecRow key={i}>✓ {s}</SpecRow>)}
            </SpecGrid>
          ) : (
            <DescText>{t.noDesc[lang]}</DescText>
          )
        )}
        {activeTab === "delivery" && (
          <>
            <DescTitle>{t.delivery[lang]}</DescTitle>
            <DescText>{t.deliveryText[lang]}</DescText>
          </>
        )}
        {activeTab === "payment" && (
          <>
            <DescTitle>{t.payment[lang]}</DescTitle>
            <DescText>{t.paymentText[lang]}</DescText>
          </>
        )}
      </Content>
    </div>
  );
}
