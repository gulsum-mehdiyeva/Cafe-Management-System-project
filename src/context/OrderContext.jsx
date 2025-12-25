import React, { createContext, useState } from "react";
import menuData from "../data/menu.json";
import masalarData from "../data/masalar.json";

export const OrderContext = createContext();

export function OrderProvider({ children }) {
  const [menu] = useState(menuData);
  const [garsonVerileri, setGarsonVerileri] = useState({});
  const [masalar, setMasalar] = useState(masalarData);

  // Masa durumunu güncelle
  const guncelleMasaDurumu = (masaNo, yeniDurum) => {
    setMasalar((prev) =>
      prev.map((m) => (m.masaNo === masaNo ? { ...m, durum: yeniDurum } : m))
    );
  };

  // Sipariş ekle
  const addCurrentOrder = (garsonId, order) => {
    // 🔒 MASANO KONTROLÜ EKLENDİ
    if (order.masaNo == null || order.masaNo <= 0) {
      console.error("Siparişte geçersiz masa numarası:", order);
      return;
    }

    guncelleMasaDurumu(order.masaNo, "dolu");
    setGarsonVerileri((prev) => {
      const garson = prev[garsonId] || { currentOrders: [], monthlyOrders: [] };
      return {
        ...prev,
        [garsonId]: {
          ...garson,
          currentOrders: [...garson.currentOrders, { ...order, id: Date.now() }],
        },
      };
    });
  };

  // Sipariş sil
  const removeCurrentOrder = (garsonId, orderId) => {
    setGarsonVerileri((prev) => {
      const garson = prev[garsonId] || { currentOrders: [], monthlyOrders: [] };
      const guncelSiparisler = garson.currentOrders.filter((o) => o.id !== orderId);
      const silinenSiparis = garson.currentOrders.find((o) => o.id === orderId);

      if (silinenSiparis) {
        const masadaKalan = Object.values(prev).some((g) =>
          g.currentOrders.some((o) => o.masaNo === silinenSiparis.masaNo)
        );
        if (!masadaKalan) {
          guncelleMasaDurumu(silinenSiparis.masaNo, "bos");
        }
      }

      return {
        ...prev,
        [garsonId]: { ...garson, currentOrders: guncelSiparisler },
      };
    });
  };

  // Ödeme sonrası masa kapat
  const closeMasa = (garsonId, masaNo) => {
    guncelleMasaDurumu(masaNo, "bos");
    setGarsonVerileri((prev) => {
      const garson = prev[garsonId] || { currentOrders: [], monthlyOrders: [] };
      const masaninSiparisleri = garson.currentOrders.filter((o) => o.masaNo === masaNo);
      const guncelCurrent = garson.currentOrders.filter((o) => o.masaNo !== masaNo);
      return {
        ...prev,
        [garsonId]: {
          currentOrders: guncelCurrent,
          monthlyOrders: [...garson.monthlyOrders, ...masaninSiparisleri],
        },
      };
    });
  };

  // Belirli garson verisi
  const getGarsonData = (garsonId) => {
    return garsonVerileri[garsonId] || { currentOrders: [], monthlyOrders: [] };
  };

  // Tüm garson verisi (getAllOrders mantığı)
  const getAllOrders = () => {
    return Object.values(garsonVerileri)
      .map((g) => g.currentOrders)
      .flat();
  };

  // Tüm masalar
  const getMasalar = () => masalar;

  return (
    <OrderContext.Provider
      value={{
        menu,
        masalar: getMasalar(),
        addCurrentOrder,
        removeCurrentOrder,
        closeMasa,
        getGarsonData,
        getAllOrders,
        getAllGarsonData: () => garsonVerileri,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}