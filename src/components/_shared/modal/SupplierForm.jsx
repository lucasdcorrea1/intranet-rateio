import React, { useState, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Stack,
  CircularProgress,
  Typography,
  Box
} from '@mui/material';
import SupplierService from 'services/SupplierService';

// Conversão da classe CpfValidator de Java para JavaScript
const CpfValidator = {
  isValid: (cpf) => {
    // Remove caracteres não numéricos
    cpf = cpf.replace(/\D/g, '');

    // Verifica se tem 11 dígitos
    if (cpf.length !== 11) return false;

    // Verifica se todos os dígitos são iguais
    if (new Set(cpf.split('')).size === 1) return false;

    // Cálculo do primeiro dígito verificador
    const firstDigit = CpfValidator.calculateDigit(cpf, 10);
    
    // Cálculo do segundo dígito verificador
    const secondDigit = CpfValidator.calculateDigit(cpf, 11);

    return parseInt(cpf.charAt(9)) === firstDigit && 
           parseInt(cpf.charAt(10)) === secondDigit;
  },

  calculateDigit: (cpf, weightStart) => {
    let sum = 0;
    for (let i = 0; i < weightStart - 1; i++) {
      const digit = parseInt(cpf.charAt(i));
      sum += digit * (weightStart - i);
    }
    const remainder = sum % 11;
    return (remainder < 2) ? 0 : (11 - remainder);
  }
};

// Conversão da classe CnpjValidator de Java para JavaScript
const CnpjValidator = {
  isValid: (cnpj) => {
    // Remove caracteres não numéricos
    cnpj = cnpj.replace(/\D/g, '');
    
    // Verifica se tem 14 dígitos
    if (cnpj.length !== 14) return false;
    
    // Verifica se todos os dígitos são iguais
    if (new Set(cnpj.split('')).size === 1) return false;
    
    // Pesos para cálculo do primeiro dígito
    const weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    // Pesos para cálculo do segundo dígito
    const weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    
    const firstDigit = CnpjValidator.calculateDigit(cnpj, weights1);
    const secondDigit = CnpjValidator.calculateDigit(cnpj, weights2);
    
    return parseInt(cnpj.charAt(12)) === firstDigit && 
           parseInt(cnpj.charAt(13)) === secondDigit;
  },
  
  calculateDigit: (cnpj, weights) => {
    let sum = 0;
    for (let i = 0; i < weights.length; i++) {
      const digit = parseInt(cnpj.charAt(i));
      sum += digit * weights[i];
    }
    const remainder = sum % 11;
    return (remainder < 2) ? 0 : (11 - remainder);
  }
};

const SupplierForm = ({ open, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    document: ''
  });
  
  const [errors, setErrors] = useState({
    name: '',
    document: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [isValidated, setIsValidated] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const inputRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'document') {
      // A validação será necessária novamente
      setIsValidated(false);
      
      // Remove caracteres não numéricos para contagem
      const numericValue = value.replace(/\D/g, '');
      
      // Limitar estritamente a quantidade de dígitos (11 para CPF, 14 para CNPJ)
      if (numericValue.length > 14) {
        return;
      }
      
      // Formatar o documento enquanto digita
      let formattedValue = '';
      
      if (numericValue.length <= 11) {
        // CPF: 123.456.789-00
        formattedValue = numericValue
          .replace(/(\d{0,3})(\d{0,3})(\d{0,3})(\d{0,2})/, function(match, p1, p2, p3, p4) {
            let result = '';
            if (p1.length) result += p1;
            if (p2.length) result += '.' + p2;
            if (p3.length) result += '.' + p3;
            if (p4.length) result += '-' + p4;
            return result;
          })
          .replace(/\.+$|^\.|\.{2,}|-+$|^-|-{2,}/g, ''); // Limpa formatação indesejada
      } else {
        // CNPJ: 12.345.678/0001-90
        formattedValue = numericValue
          .replace(/(\d{0,2})(\d{0,3})(\d{0,3})(\d{0,4})(\d{0,2})/, function(match, p1, p2, p3, p4, p5) {
            let result = '';
            if (p1.length) result += p1;
            if (p2.length) result += '.' + p2;
            if (p3.length) result += '.' + p3;
            if (p4.length) result += '/' + p4;
            if (p5.length) result += '-' + p5;
            return result;
          })
          .replace(/^\.|\.{2,}|\.+$|^\/|\/{2,}|\/+$|^-|-{2,}|-+$/g, '') // Limpa formatação indesejada
      }
      
      setFormData(prev => ({ ...prev, [name]: formattedValue }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handlePaste = (e) => {
    if (e.target.name === 'document') {
      // Captura o texto colado
      const pasteData = (e.clipboardData || window.clipboardData).getData('Text');
      
      // Remove caracteres não numéricos
      const numericValue = pasteData.replace(/\D/g, '');
      
      // Se o texto colado tiver mais de 14 dígitos, impede a colagem
      if (numericValue.length > 14) {
        e.preventDefault();
      }
    }
  };

  const validateDocument = () => {
    setIsValidating(true);
    
    // Remove caracteres não numéricos para validação
    const numericValue = formData.document.replace(/\D/g, '');
    
    let documentError = '';
    let isValid = false;
    
    if (numericValue.length === 0) {
      documentError = 'Documento é obrigatório';
    } else if (numericValue.length === 11) {
      isValid = CpfValidator.isValid(numericValue);
      documentError = isValid ? '' : 'CPF inválido';
    } else if (numericValue.length === 14) {
      isValid = CnpjValidator.isValid(numericValue);
      documentError = isValid ? '' : 'CNPJ inválido';
    } else {
      documentError = 'Documento inválido. CPF deve ter 11 dígitos e CNPJ 14 dígitos';
    }
    
    setErrors(prev => ({ ...prev, document: documentError }));
    setIsValidated(isValid);
    setIsValidating(false);
    
    return isValid;
  };

  const validateName = () => {
    const nameError = !formData.name.trim() ? 'Nome é obrigatório' : '';
    setErrors(prev => ({ ...prev, name: nameError }));
    return !nameError;
  };

  const validateForm = () => {
    const isNameValid = validateName();
    return isNameValid && isValidated; // O documento já foi validado pelo botão "Validar"
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      const payload = {
        name: formData.name.trim(),
        document: formData.document.replace(/\D/g, '') // Envia apenas os números
      };

      await SupplierService.createSupplier(payload);
      onSuccess(); // Notificação será tratada pelo componente pai
      handleClose();
    } catch (error) {
      console.error('Erro ao criar fornecedor:', error);
      // O erro será tratado pelo componente pai através do onSuccess/onError se necessário
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({ name: '', document: '' });
    setErrors({ name: '', document: '' });
    setIsValidated(false);
    onClose();
  };

  const getDocumentLabel = () => {
    const numericValue = formData.document.replace(/\D/g, '');
    if (numericValue.length === 0 || numericValue.length === 11) {
      return "CPF *";
    } else {
      return "CNPJ *";
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Cadastrar Novo Fornecedor</DialogTitle>
      
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1, padding: '20px 0' }}>
          <TextField
            label="Nome completo *"
            name="name"
            value={formData.name}
            onChange={handleChange}
            error={!!errors.name}
            helperText={errors.name}
            fullWidth
            disabled={loading}
          />
          
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <TextField
                label={getDocumentLabel()}
                name="document"
                value={formData.document}
                onChange={handleChange}
                onPaste={handlePaste}
                error={!!errors.document}
                helperText={errors.document || 'CPF (11 dígitos) ou CNPJ (14 dígitos)'}
                fullWidth
                disabled={loading || isValidated}
                inputRef={inputRef}
                InputProps={{
                  // Função para garantir a limitação rígida
                  onKeyDown: (e) => {
                    const numericValue = formData.document.replace(/\D/g, '');
                    // Permitir teclas de controle (backspace, delete, etc)
                    const isControlKey = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.key);
                    // Permitir números
                    const isNumber = /^\d$/.test(e.key);
                    // Bloquear a entrada se já atingiu o limite e não é uma tecla de controle
                    if (numericValue.length >= 14 && !isControlKey && isNumber) {
                      e.preventDefault();
                    }
                  }
                }}
              />
<Button
  variant="contained"
  color="primary"
  onClick={validateDocument}
  disabled={
    loading || 
    isValidating || 
    formData.document.replace(/\D/g, '').length < 11 || // Mínimo 11 dígitos para validar
    isValidated || // Já validado
    formData.document.replace(/\D/g, '').length > 14 // Mais que 14 dígitos
  }
  sx={{ whiteSpace: 'nowrap', minWidth: '100px' }}
>
  {isValidating ? <CircularProgress size={20} /> : 'Validar'}
</Button>
            </Box>
            
            {isValidated && (
              <Typography color="success.main" variant="body2" sx={{ mt: 1 }}>
                Documento validado com sucesso!
              </Typography>
            )}
          </Box>
        </Stack>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Cancelar
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained" 
          color="primary"
          disabled={loading || !isValidated}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {loading ? 'Salvando...' : 'Salvar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SupplierForm;