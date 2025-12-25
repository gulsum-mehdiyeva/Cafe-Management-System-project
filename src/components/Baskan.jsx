import React, { useContext, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Chip,
  Grid,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import { OrderContext } from "../context/OrderContext";

// Tarih yardimci fonksiyonlari
const today = () => new Date().toISOString().split('T')[0];
const thisWeek = () => {
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - now.getDay());
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return { start: start.toISOString().split('T')[0], end: end.toISOString().split('T')[0] };
};
const thisMonth = () => new Date().toISOString().split('T')[0].slice(0, 7);

const isInDateRange = (dateStr, range) => {
  const orderDate = dateStr.split('T')[0];
  if (range === 'daily') return orderDate === today();
  if (range === 'weekly') {
    const { start, end } = thisWeek();
    return orderDate >= start && orderDate <= end;
  }
  if (range === 'monthly') return orderDate.startsWith(thisMonth());
  return true; 
};

export default function Baskan() {
  const { masalar, getAllGarsonData } = useContext(OrderContext);
  const [dateRange, setDateRange] = useState('daily');

  const tumGarsonVerileri = getAllGarsonData();

  // geçersiz masaNumaralı siparişleri filtrele
  const aktifSiparisler = [];
  Object.values(tumGarsonVerileri).forEach(garson => {
    garson.currentOrders
      .filter(s => s.masaNo != null && typeof s.masaNo === 'number' && s.masaNo > 0)
      .forEach(s => aktifSiparisler.push(s));
  });

  // GECMIS SIPARISLER (filtrelenmiş) 
  const filteredOrders = [];
  Object.values(tumGarsonVerileri).forEach(garson => {
    garson.monthlyOrders.forEach(order => {
      if (isInDateRange(order.tarih, dateRange)) {
        filteredOrders.push(order);
      }
    });
  });

  // GARSON RAPORU (sipariş sayısına göre sıralı) 
  const garsonRaporu = {};
  filteredOrders.forEach(order => {
    if (!garsonRaporu[order.garsonId]) {
      garsonRaporu[order.garsonId] = { ad: order.garsonAdi, gelir: 0, siparis: 0 };
    }
    garsonRaporu[order.garsonId].gelir += order.fiyat;
    garsonRaporu[order.garsonId].siparis += 1;
  });

  const siraliGarsonlar = Object.entries(garsonRaporu)
    .sort(([,a], [,b]) => b.siparis - a.siparis);

  //EN COK SATILAN URUNLER 
  const urunSayaci = {};
  filteredOrders.forEach(order => {
    urunSayaci[order.urun] = (urunSayaci[order.urun] || 0) + 1;
  });
  const enCokSatilanUrunler = Object.entries(urunSayaci)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // MASALAR ICIN YARDIMCI FONKSIYONLAR 
  const getMasaDurumu = (masaNo) => aktifSiparisler.some(s => s.masaNo === masaNo) ? "dolu" : "bos";
  const getGarsonAdi = (masaNo) => {
    const s = aktifSiparisler.find(s => s.masaNo === masaNo);
    return s ? s.garsonAdi : null;
  };

  return (
    <Box sx={{ maxWidth: 1200, margin: "0 auto", p: 3, backgroundColor: "#f5f5f5", borderRadius: 3 }}>
      {/* Başlık */}
      <Typography variant="h4" gutterBottom align="center" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mb: 4 }}>
        <AdminPanelSettingsIcon sx={{ mr: 1, color: '#ff7043', fontSize: 40 }} /> Başkan – Yönetim Paneli
      </Typography>

      {/* Tarih Filtreleme Butonları */}
      <Box sx={{ textAlign: "center", mb: 3 }}>
        {['daily', 'weekly', 'monthly', 'all'].map(key => (
          <Button
            key={key}
            variant={dateRange === key ? "contained" : "outlined"}
            onClick={() => setDateRange(key)}
            sx={{
              mx: 1, mb: 1,
              fontWeight: 'bold',
              textTransform: 'none',
              '&:hover': { backgroundColor: dateRange !== key ? '#e0e0e0' : undefined }
            }}
          >
            {key === 'daily' ? 'Günlük' : key === 'weekly' ? 'Haftalık' : key === 'monthly' ? 'Aylık' : 'Tümü'}
          </Button>
        ))}
      </Box>

      {/* Garson Performansı */}
      <Accordion defaultExpanded sx={{ mb: 2, boxShadow: 2, borderRadius: 2 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6">
            Garson Performansı ({dateRange === 'daily' ? 'Günlük' : dateRange === 'weekly' ? 'Haftalık' : dateRange === 'monthly' ? 'Aylık' : 'Tüm Zamanlar'})
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          {siraliGarsonlar.length === 0 ? (
            <Typography>Bu dönemde sipariş bulunamadı.</Typography>
          ) : (
            <TableContainer component={Paper} sx={{ boxShadow: 3, borderRadius: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Sıra</strong></TableCell>
                    <TableCell><strong>Garson</strong></TableCell>
                    <TableCell align="right"><strong>Sipariş</strong></TableCell>
                    <TableCell align="right"><strong>Gelir</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {siraliGarsonlar.map(([id, data], index) => (
                    <TableRow key={id}>
                      <TableCell>{index + 1}.</TableCell>
                      <TableCell>{data.ad}</TableCell>
                      <TableCell align="right">{data.siparis}</TableCell>
                      <TableCell align="right">{data.gelir} TL</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </AccordionDetails>
      </Accordion>

      {/* En Çok Satılan Ürünler */}
      <Accordion defaultExpanded sx={{ mb: 2, boxShadow: 2, borderRadius: 2 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6">
            En Çok Satılan Ürünler ({dateRange === 'daily' ? 'Günlük' : dateRange === 'weekly' ? 'Haftalık' : dateRange === 'monthly' ? 'Aylık' : 'Tüm Zamanlar'})
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          {enCokSatilanUrunler.length === 0 ? (
            <Typography>Bu dönemde ürün satışı bulunamadı.</Typography>
          ) : (
            <TableContainer component={Paper} sx={{ boxShadow: 3, borderRadius: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Sıra</strong></TableCell>
                    <TableCell><strong>Ürün</strong></TableCell>
                    <TableCell align="right"><strong>Adet</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {enCokSatilanUrunler.map(([urun, adet], index) => (
                    <TableRow key={urun}>
                      <TableCell>{index + 1}.</TableCell>
                      <TableCell>{urun}</TableCell>
                      <TableCell align="right">{adet}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </AccordionDetails>
      </Accordion>

      {/* Masa Haritası */}
      <Accordion defaultExpanded sx={{ mb: 2, boxShadow: 2, borderRadius: 2 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6">Masa Haritası</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={2}>
            {masalar.map(masa => {
              const durum = getMasaDurumu(masa.masaNo);
              const garsonAdi = getGarsonAdi(masa.masaNo);
              return (
                <Grid item key={masa.masaNo}>
                  <Box
                    sx={{
                      width: 80,
                      height: 80,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                      borderRadius: 2,
                      bgcolor: durum === "dolu" ? "#ffcdd2" : "#c8e6c9",
                      border: durum === "dolu" ? "2px solid #d32f2f" : "2px solid #388e3c",
                      fontWeight: "bold",
                      boxShadow: 1,
                      transition: "0.2s",
                      "&:hover": { transform: "scale(1.05)" }
                    }}
                  >
                    <Typography variant="body1">Masa {masa.masaNo}</Typography>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>
                      {masa.kapasite} kişilik
                    </Typography>
                    {durum === "dolu" && garsonAdi && (
                      <Typography variant="caption" color="primary" sx={{ mt: 0.5 }}>
                        {garsonAdi}
                      </Typography>
                    )}
                  </Box>
                </Grid>
              );
            })}
          </Grid>
          <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
            <Chip label="Dolu" color="error" variant="outlined" />
            <Chip label="Boş" color="success" variant="outlined" />
          </Box>
        </AccordionDetails>
      </Accordion>

      {/* Aktif Masalar */}
      <Accordion defaultExpanded sx={{ mb: 2, boxShadow: 2, borderRadius: 2 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6">
            Aktif Masalar ({new Set(aktifSiparisler.map(s => s.masaNo)).size})
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          {aktifSiparisler.length === 0 ? (
            <Typography>Şu anda hiç aktif masa yok.</Typography>
          ) : (
            <Grid container spacing={1}>
              {[...new Set(aktifSiparisler.map(s => s.masaNo))].map(masaNo => {
                const garsonAdi = getGarsonAdi(masaNo);
                const kapasite = masalar.find(m => m.masaNo === masaNo)?.kapasite || 0;
                return (
                  <Grid item key={masaNo}>
                    <Chip
                      label={`Masa ${masaNo} (${kapasite} kişilik)`}
                      color="warning"
                      variant="outlined"
                      sx={{ mr: 1 }}
                    />
                    {garsonAdi && (
                      <Chip
                        label={garsonAdi}
                        size="small"
                        color="primary"
                        sx={{ ml: 1 }}
                      />
                    )}
                  </Grid>
                );
              })}
            </Grid>
          )}
        </AccordionDetails>
      </Accordion>
    </Box>
  );
}