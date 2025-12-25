// src/App.js
import React from "react";
import { OrderProvider } from "./context/OrderContext";
import Garson from "./components/Garson";
import Kasa from "./components/Kasa";
import Baskan from "./components/Baskan";

function App() {
  return (
    <OrderProvider>
      <div style={{
        minHeight: "100vh",
        backgroundColor: "#e7f6eeff", 
        padding: "20px",
        boxSizing: "border-box"
      }}>
        <h1 style={{ textAlign: "center", color: "#2c3e50", marginBottom: "30px" }}>
          Kafe Yönetim Sistemi
        </h1>
        
        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", justifyContent: "center" }}>
          <div style={{ flex: 1, minWidth: "300px" }}>
            <Garson garsonId="G001" garsonAdi="Ahmet" />
          </div>
          <div style={{ flex: 1, minWidth: "300px" }}>
            <Garson garsonId="G002" garsonAdi="Ayşe" />
          </div>
        </div>

        <div style={{ marginTop: "30px" }}>
          <Kasa />
        </div>

        <div style={{ marginTop: "30px" }}>
          <Baskan />
        </div>
      </div>
    </OrderProvider>
  );
}

export default App;