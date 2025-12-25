import React, { useContext, useState, useEffect, useRef } from "react";
import {
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Paper,
  List,
  ListItem,
  Divider,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import { OrderContext } from "../context/OrderContext";

export default function Garson({ garsonId, garsonAdi }) {
  const { menu, masalar, addCurrentOrder, removeCurrentOrder, getGarsonData, getAllGarsonData } =
    useContext(OrderContext);

  const { currentOrders } = getGarsonData(garsonId);

  const [masaNo, setMasaNo] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubCategory, setSelectedSubCategory] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);

  const prevOrderCount = useRef(currentOrders.length);

  // Sadece kendi aktif masaları + tamamen boş masalar seçilebilir
  const tumAktifMasaNumaralari = new Set(
    Object.values(getAllGarsonData())
      .flatMap(g => g.currentOrders.map(o => o.masaNo))
      .filter(masaNo => masaNo != null)
  );

  const kendiAktifMasalari = new Set(
    currentOrders.map(s => s.masaNo).filter(masaNo => masaNo != null)
  );

  const secilebilirMasalar = masalar?.filter(m => {
    const tamamenBos = !tumAktifMasaNumaralari.has(m.masaNo);
    const kendiAktifMasa = kendiAktifMasalari.has(m.masaNo);
    return tamamenBos || kendiAktifMasa;
  }) || [];

  //önceki aktif masayı koru
  useEffect(() => {
    if (secilebilirMasalar.length > 0) {
      if (masaNo === null || !secilebilirMasalar.some(m => m.masaNo === masaNo)) {
        const oncekiAktif = currentOrders.length > 0 ? currentOrders[0].masaNo : null;
        if (oncekiAktif && secilebilirMasalar.some(m => m.masaNo === oncekiAktif)) {
          setMasaNo(oncekiAktif);
        } else {
          setMasaNo(secilebilirMasalar[0].masaNo);
        }
      }
    }
  }, [secilebilirMasalar, masaNo, currentOrders]);

  // Ödeme sonrası formu sıfırla
  useEffect(() => {
    if (prevOrderCount.current > 0 && currentOrders.length === 0) {
      resetForm(true);
    }
    prevOrderCount.current = currentOrders.length;
  }, [currentOrders]);

  const resetForm = (fullReset = false) => {
    if (fullReset && secilebilirMasalar.length > 0) {
      setMasaNo(secilebilirMasalar[0].masaNo);
    }
    setSelectedCategory("");
    setSelectedSubCategory("");
    setSelectedItem(null);
  };

  // Menü verisi
  const mainCategories = Object.keys(menu || {});
  const currentCategoryData = (menu || {})[selectedCategory] || {};
  let subCategories = [];
  let items = [];

  if (Array.isArray(currentCategoryData)) {
    items = currentCategoryData;
  } else if (typeof currentCategoryData === "object") {
    subCategories = Object.keys(currentCategoryData).filter(
      (k) => !["boyutFarklari", "ekstralar"].includes(k)
    );
    if (selectedSubCategory) {
      items = currentCategoryData[selectedSubCategory] || [];
    }
  }

  const handleAddOrder = () => {
    if (!selectedItem || masaNo == null) return;

    addCurrentOrder(garsonId, {
      garsonId,
      garsonAdi,
      masaNo,
      kategori: selectedCategory,
      altKategori: selectedSubCategory || null,
      urun: selectedItem.name,
      fiyat: selectedItem.price,
      tarih: new Date().toISOString(),
    });

    setSelectedItem(null);
  };

  return (
    <Box
      sx={{
        maxWidth: 600,
        mx: "auto",
        p: 3,
        bgcolor: "#f9f9f9",
        borderRadius: 3,
        boxShadow: 3,
      }}
    >
      <Typography
        variant="h5"
        gutterBottom
        sx={{ display: "flex", alignItems: "center", mb: 3, color: "#333" }}
      >
        <RestaurantIcon sx={{ mr: 1, color: "#ff7043" }} />
        {garsonAdi} – Garson Paneli
      </Typography>

      {/* MASA SEÇİMİ: Boş masalar + kendi aktif masaları */}
      <FormControl fullWidth margin="normal">
        <InputLabel>Masa Seç</InputLabel>
        <Select
        data-cy="masa-sec"
          value={masaNo ?? ""}
          label="Masa Seç"
          onChange={(e) => setMasaNo(Number(e.target.value))}
          sx={{ bgcolor: "#fff", borderRadius: 1 }}
        >
          {secilebilirMasalar.map((m) => (
            <MenuItem key={m.masaNo} value={m.masaNo}>
              Masa {m.masaNo} ({m.kapasite} kişilik)
              {kendiAktifMasalari.has(m.masaNo) && (
                <Typography
                  component="span"
                  sx={{ ml: 1, fontSize: "0.75rem", color: "primary.main" }}
                >
                  (aktif)
                </Typography>
              )}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* ANA KATEGORİ */}
      <FormControl fullWidth margin="normal">
        <InputLabel>Ana Kategori</InputLabel>
        <Select
        data-cy="ana-kategori"
          value={selectedCategory}
          label="Ana Kategori"
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            setSelectedSubCategory("");
            setSelectedItem(null);
          }}
          sx={{ bgcolor: "#fff", borderRadius: 1 }}
        >
          <MenuItem value="">Seçiniz</MenuItem>
          {mainCategories.map((cat) => (
            <MenuItem key={cat} value={cat}>
              {cat.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* ALT KATEGORİ */}
      {subCategories.length > 0 && (
        <FormControl fullWidth margin="normal">
          <InputLabel>Alt Kategori</InputLabel>
          <Select
          data-cy="alt-kategori"
            value={selectedSubCategory}
            label="Alt Kategori"
            onChange={(e) => {
              setSelectedSubCategory(e.target.value);
              setSelectedItem(null);
            }}
            sx={{ bgcolor: "#fff", borderRadius: 1 }}
          >
            <MenuItem value="">Seçiniz</MenuItem>
            {subCategories.map((sub) => (
              <MenuItem key={sub} value={sub}>
                {sub.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}

      {/* ÜRÜN */}
      {items.length > 0 && (
        <FormControl fullWidth margin="normal">
          <InputLabel>Ürün</InputLabel>
          <Select
          data-cy="urun"
            value={selectedItem?.name || ""}
            label="Ürün"
            onChange={(e) => setSelectedItem(items.find((i) => i.name === e.target.value))}
            sx={{ bgcolor: "#fff", borderRadius: 1 }}
          >
            <MenuItem value="">Seçiniz</MenuItem>
            {items.map((item, i) => (
              <MenuItem key={i} value={item.name}>
                {item.name} – {item.price} TL
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}

      <Button
        fullWidth
        sx={{
          mt: 2,
          bgcolor: "#4caf50",
          color: "#fff",
          "&:hover": { bgcolor: "#45a049" },
        }}
        variant="contained"
        startIcon={<AddIcon />}
        disabled={!selectedItem}
        onClick={handleAddOrder}
        data-cy="siparis-ekle"
      >
        Sipariş Ekle
      </Button>

      {/* AKTİF SİPARİŞLER */}
      <Paper sx={{ mt: 4, p: 2, bgcolor: "#fff8e1", borderRadius: 2, boxShadow: 2 }}>
        <Typography variant="h6" sx={{ mb: 2, color: "#555" }}>
          Aktif Siparişler
        </Typography>
        {currentOrders.length === 0 ? (
          <Typography>Henüz sipariş yok.</Typography>
        ) : (
          <List>
            {currentOrders.map((s) => (
              <React.Fragment key={s.id}>
                <ListItem
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    bgcolor: "#f0f0f0",
                    borderRadius: 2,
                    mb: 1,
                  }}
                >
                  Masa {s.masaNo}: {s.urun} – {s.fiyat} TL
                  <Box>
                    <Button
                      size="small"
                      color="error"
                      sx={{ ml: 2 }}
                      startIcon={<DeleteIcon />}
                      onClick={() => removeCurrentOrder(garsonId, s.id)}
                      data-cy="siparis-sil"
                    >
                      Sil
                    </Button>
                    <Button
                      size="small"
                      color="primary"
                      sx={{ ml: 1 }}
                      onClick={() => {
                        // İkinci sipariş eklerken aynı masayı seç
                        setMasaNo(s.masaNo);
                        resetForm(false);
                      }}
                      data-cy="ilave-siparis"
                    >
                      Sipariş ekle
                    </Button>
                  </Box>
                </ListItem>
                <Divider />
              </React.Fragment>
            ))}
          </List>
        )}
      </Paper>
    </Box>
  );
}