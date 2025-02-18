import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from "@mui/material";
import { Stack } from "@mui/system";
// import Button from "themes/overrides/Button";

const DialogCategory = ({ open, isEditing, currentGroup, setCurrentGroup, onClose, handleSave }) => {
return (
  <Dialog open={open} onClose={() => setOpenDialog(false)} fullWidth maxWidth="sm">
    <DialogTitle>{isEditing ? 'Editar Grupo de Estoque' : 'Adicionar Grupo de Estoque'}</DialogTitle>
    <DialogContent>
      <Stack spacing={2} sx={{ mt: 1 }}>
        <TextField
          label="Nome"
          fullWidth
          value={currentGroup.name}
          onChange={(e) => setCurrentGroup({ ...currentGroup, name: e.target.value })}
        />
        {!isEditing && (
          <>
            <TextField
              label="Identifier"
              disabled={isEditing}
              fullWidth
              value={currentGroup.identifier}
              onChange={(e) => setCurrentGroup({ ...currentGroup, identifier: e.target.value })}
            />
            <TextField
              label="Categoria"
              disabled={isEditing}
              fullWidth
              value={currentGroup.category}
              onChange={(e) => setCurrentGroup({ ...currentGroup, category: e.target.value })}
            />
            <TextField
              label="Cor"
              disabled={isEditing}
              fullWidth
              value={currentGroup.color}
              onChange={(e) => setCurrentGroup({ ...currentGroup, color: e.target.value })}
            />
            <TextField
              label="Tamanho"
              disabled={isEditing}
              fullWidth
              value={currentGroup.size}
              onChange={(e) => setCurrentGroup({ ...currentGroup, size: e.target.value })}
            />
          </>
        )}
        <TextField
          label="Estoque"
          fullWidth
          type="number"
          value={currentGroup.stock_value}
          onChange={(e) =>
            setCurrentGroup({ ...currentGroup, stock_value: parseFloat(e.target.value) })
          }
        />
      </Stack>
    </DialogContent>
    <DialogActions style={{ display: 'flex', flexDirection: 'column' }}>
      <Button onClick={onClose}>Cancelar</Button>
      <Button variant="contained" onClick={handleSave}>
        Salvar
      </Button>
    </DialogActions>
  </Dialog>
  )

}

export default DialogCategory;