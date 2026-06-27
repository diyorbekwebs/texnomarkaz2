import React from "react";
import styled, { keyframes } from "styled-components";
import { colors } from "../../styles/global";

const fadeIn = keyframes`
  from { opacity: 0; transform: scale(0.97); }
  to   { opacity: 1; transform: scale(1); }
`;

const MainImg = styled.div`
  background: linear-gradient(135deg, #f0f4ff 0%, #e8f0fe 100%);
  border-radius: 20px;
  display: flex; align-items: center; justify-content: center;
  padding: 32px;
  min-height: 360px;
  position: relative;
  img {
    width: 100%; max-width: 280px;
    object-fit: contain;
    animation: ${fadeIn} 0.3s ease;
    filter: drop-shadow(0 20px 40px rgba(0,0,0,0.15));
  }
`;

const Placeholder = styled.div`
  font-size: 48px;
  opacity: 0.3;
`;

export default function Gallery({ image, name }) {
  return (
    <MainImg>
      {image ? (
        <img src={image} alt={name} />
      ) : (
        <Placeholder>📱</Placeholder>
      )}
    </MainImg>
  );
}
