// src/components/third-party/ExcelButtonCard.jsx
import React, { useState } from 'react';
import {
  Box,
  Button,
  Grid,
  Typography,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import {
  CloudUploadOutlined,
  FileExcelOutlined,
  PlusSquareOutlined
} from '@ant-design/icons';

import ExcelService from 'services/ProductSyncService';

export default function ExcelButtonCard({ handleNewGroup}) {
  const [loadingDownload, setLoadingDownload] = useState(false);
  const [loadingUpload, setLoadingUpload] = useState(false);
  const [csvFile, setCsvFile] = useState(null);

  // Estados para a modal de feedback
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadTime, setUploadTime] = useState(null);

  // Função para download da planilha
  const handleDownloadExcel = async () => {
    setLoadingDownload(true);
    const startTime = Date.now();
    try {
      await ExcelService.downloadExcel();
      const duration = Date.now() - startTime;
      setUploadTime(duration);
      setUploadModalOpen(true);
    } catch (error) {
      console.error('Erro ao baixar planilha:', error);
      alert('Erro ao baixar a planilha.');
    }
    setLoadingDownload(false);
  };

  // Manipula a seleção do arquivo CSV
  const handleCSVChange = (event) => {
    if (event.target.files && event.target.files[0]) {
      setCsvFile(event.target.files[0]);
    }
  };

  // Função para upload do CSV
  const handleUploadCSV = async () => {
    if (!csvFile) return;
    setLoadingUpload(true);
    const startTime = Date.now();
    try {
      await ExcelService.uploadCSV(csvFile);
      const duration = Date.now() - startTime;
      setUploadTime(duration);
      setUploadModalOpen(true);
    } catch (error) {
      console.error('Erro no upload do CSV:', error);
      alert('Erro no upload do CSV.');
    }
    setLoadingUpload(false);
  };

  return (
    <Box sx={{ p: 2 }}>
      <Dialog
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Operação Concluída</DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            A operação foi concluída com sucesso.
          </Typography>
          <Typography variant="body2">
            Tempo: {Math.floor(uploadTime / 1000)} segundos.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            variant="contained"
            onClick={() => {
              setUploadModalOpen(false);
              window.location.reload();
            }}
          >
            Fechar
          </Button>
        </DialogActions>
      </Dialog>

      <Typography variant="h5" gutterBottom>
        Dados
      </Typography>
      <Grid container spacing={2} alignItems="center">
        <Grid item>
          <Button
            variant="contained"
            color="primary"
            startIcon={
              <PlusSquareOutlined style={{ fontSize: 18 }} />
            }
            onClick={handleNewGroup}
            disabled={loadingDownload || loadingUpload}
          >
            Novo Grupo
          </Button>
        </Grid>
        <Grid item>
          <Button
            variant="contained"
            color="primary"
            startIcon={
              loadingDownload ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <FileExcelOutlined style={{ fontSize: 18 }} />
              )
            }
            onClick={handleDownloadExcel}
            disabled={loadingDownload || loadingUpload}
          >
            {loadingDownload ? 'Baixando...' : 'Baixar Planilha'}
          </Button>
        </Grid>
        <Grid item>
          <Button
            variant="contained"
            color="secondary"
            startIcon={
              loadingUpload ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <CloudUploadOutlined />
              )
            }
            component="label"
            disabled={loadingDownload || loadingUpload}
          >
            {loadingUpload ? 'Enviando CSV...' : 'Upload CSV'}
            <input
              type="file"
              accept=".xlsx"
              hidden
              onChange={handleCSVChange}
            />
          </Button>
        </Grid>
        {csvFile && (
          <Grid item>
            <Typography variant="body2">{csvFile.name}</Typography>
            <Button
              variant="outlined"
              onClick={handleUploadCSV}
              disabled={loadingUpload}
            >
              Confirmar Upload
            </Button>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
