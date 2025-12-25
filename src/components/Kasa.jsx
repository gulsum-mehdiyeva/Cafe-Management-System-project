import React, { useContext } from "react";
import { Box, Typography, Paper, List, ListItem, Button, Grid } from "@mui/material";
import PaidIcon from "@mui/icons-material/Paid";
import { OrderContext } from "../context/OrderContext";

export default function Kasa() {
  const { getAllGarsonData, closeMasa } = useContext(OrderContext);
  const tumVeriler = getAllGarsonData();

  // garsonId key'den alınıyor
  const aktifSiparisler = [];
  Object.entries(tumVeriler).forEach(([garsonId, garson]) => {
    garson.currentOrders.forEach((s) => {
      aktifSiparisler.push({ ...s, garsonId });
    });
  });

  const masaOzetleri = {};
  aktifSiparisler.forEach((s) => {
    if (!masaOzetleri[s.masaNo]) {
      masaOzetleri[s.masaNo] = {
        toplam: 0,
        garsonAdi: s.garsonAdi || "Bilinmiyor",
      };
    }
    masaOzetleri[s.masaNo].toplam += s.fiyat;
  });

  const odemeAl = (masaNo) => {
    const ilkSiparis = aktifSiparisler.find((s) => s.masaNo === masaNo);
    if (ilkSiparis) {
      closeMasa(ilkSiparis.garsonId, masaNo); // Artık garsonId tanımlı
    }
  };

  return (
    <Box
      sx={{
        maxWidth: 800,
        margin: "0 auto",
        p: 3,
        backgroundColor: "#f9f9f9",
        borderRadius: 3,
        boxShadow: 4,
      }}
    >
      <Typography
        variant="h5"
        gutterBottom
        sx={{ mb: 3, display: "flex", alignItems: "center" }}
      >
        <PaidIcon sx={{ mr: 1, color: "green" }} /> Kasa Paneli
      </Typography>

      {Object.keys(masaOzetleri).length === 0 ? (
        <Typography sx={{ textAlign: "center", mt: 5 }}>
          Aktif ödeme bekleyen masa yok.
        </Typography>
      ) : (
        <Paper sx={{ p: 2, backgroundColor: "#fff", borderRadius: 3 }}>
          <List>
            {Object.entries(masaOzetleri)
              .sort(([a], [b]) => Number(a) - Number(b))
              .map(([masaNo, ozet]) => (
                <ListItem
                  key={masaNo}
                  sx={{
                    mb: 2,
                    borderRadius: 2,
                    transition: "0.2s",
                    "&:hover": { backgroundColor: "#f0f0f0" },
                  }}
                >
                  <Grid container alignItems="center">
                    <Grid item xs={4}>
                      <strong>Masa {masaNo}</strong> ({ozet.garsonAdi})
                    </Grid>
                    <Grid item xs={4} textAlign="center">
                      <Typography variant="h6" color="error">
                        {ozet.toplam} TL
                      </Typography>
                    </Grid>
                    <Grid item xs={4} textAlign="right">
                      <Button
                        variant="contained"
                        color="success"
                        onClick={() => odemeAl(Number(masaNo))}
                        startIcon={<PaidIcon />}
                        sx={{ textTransform: "none", fontWeight: "bold" }}
                      >
                        Ödeme Al
                      </Button>
                    </Grid>
                  </Grid>
                </ListItem>
              ))}
          </List>
        </Paper>
      )}
    </Box>
  );
}
