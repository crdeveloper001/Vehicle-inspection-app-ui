import { useState, type ReactNode } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  MenuItem,
  Radio,
  RadioGroup,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CancelIcon from '@mui/icons-material/Cancel';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import { PurchaseReport } from '../../interfaces/PurchaseReport';
import useReports from '../../hooks/UseReports/UseReports';

type PurchaseReportFormValues = Omit<PurchaseReport, '_id' | 'createdAt' | 'updatedAt'>;
type ClientType = 'registered' | 'new';
type ConditionField = 'engineCondition' | 'brakeCondition' | 'suspensionCondition';
type NotesField = 'engineNotes' | 'brakeNotes' | 'suspensionNotes';
type TextFieldName = Exclude<keyof PurchaseReportFormValues, 'year'>;

type CreateNewReportProps = {
  onSave?: (report: PurchaseReportFormValues) => void;
  loading?: boolean;
  error?: string | null;
};

type ClientSearchResult = {
  clientName: string;
  clientLastname: string;
  clientPhone: string;
};

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ||
  'https://vehicle-inspection-app-server.onrender.com';
const CLIENTS_ROUTE = import.meta.env.VITE_API_CLIENTS_ROUTE || '/api/clients';

const carBrands = [
  'Toyota', 'Honda', 'Ford', 'Chevrolet', 'Nissan', 'BMW', 'Mercedes-Benz',
  'Volkswagen', 'Hyundai', 'Kia', 'Audi', 'Lexus', 'Subaru', 'Mazda', 'Jeep',
  'Dodge', 'Ram', 'GMC', 'Tesla', 'Volvo',
];

const conditionOptions = [
  { value: 'Excellente Estado', label: 'Excelente estado' },
  { value: 'Buen Estado', label: 'Buen estado' },
  { value: 'Regular', label: 'Regular' },
  { value: 'Requiere Atencion', label: 'Requiere atención' },
  { value: 'Mala condicion', label: 'Mala condición' },
];

const initialFormState: PurchaseReportFormValues = {
  clientName: '',
  clientLastname: '',
  clientPhone: '',
  make: '',
  model: '',
  year: undefined,
  plate: '',
  vin: '',
  mileage: '',
  engineCondition: '',
  engineNotes: '',
  brakeCondition: '',
  brakeNotes: '',
  suspensionCondition: '',
  suspensionNotes: '',
  body: '',
  interior: '',
  tires: '',
  conclusion: '',
  createdBy: '',
};

const getCreatedBy = (): string => {
  try {
    const user: unknown = JSON.parse(sessionStorage.getItem('user') || 'null');
    if (!user || typeof user !== 'object') return '';

    const { name, userType } = user as { name?: unknown; userType?: unknown };
    const userName = typeof name === 'string' ? name : '';
    const role = typeof userType === 'string' ? userType : '';
    return userName || role
      ? `${userName}${userName && role ? ' | ' : ''}${role ? `(${role})` : ''}`
      : '';
  } catch {
    return '';
  }
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const getClientField = (client: Record<string, unknown>, keys: string[]): string => {
  for (const key of keys) {
    const value = client[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
};

const getClientSearchResult = (data: unknown): ClientSearchResult | null => {
  const client = Array.isArray(data) ? data[0] : data;
  if (!isRecord(client)) return null;

  const result = {
    clientName: getClientField(client, ['clientName', 'firstName', 'name']),
    clientLastname: getClientField(client, ['clientLastname', 'lastName', 'lastname']),
    clientPhone: getClientField(client, ['clientPhone', 'phone', 'phoneNumber']),
  };

  return result.clientName || result.clientLastname || result.clientPhone ? result : null;
};

const FormSection = ({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) => (
  <Card variant="outlined" sx={{ borderRadius: 2 }}>
    <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
      <Stack spacing={2}>
        <Box>
          <Typography variant="h6" component="h2" fontWeight={600}>
            {title}
          </Typography>
          {description && (
            <Typography variant="body2" color="text.secondary">
              {description}
            </Typography>
          )}
        </Box>
        {children}
      </Stack>
    </CardContent>
  </Card>
);

const FieldGrid = ({ children }: { children: ReactNode }) => (
  <Box
    sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
      gap: 2,
    }}
  >
    {children}
  </Box>
);

const InspectionSection = ({
  title,
  conditionField,
  notesField,
  values,
  onTextChange,
  onConditionChange,
}: {
  title: string;
  conditionField: ConditionField;
  notesField: NotesField;
  values: PurchaseReportFormValues;
  onTextChange: (field: NotesField, value: string) => void;
  onConditionChange: (field: ConditionField, value: string) => void;
}) => (
  <FormSection title={title}>
    <FieldGrid>
      <TextField
        select
        label="Condition"
        value={values[conditionField] ?? ''}
        onChange={event => onConditionChange(conditionField, event.target.value)}
      >
        <MenuItem value="">Not assessed</MenuItem>
        {conditionOptions.map(option => (
          <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
        ))}
      </TextField>
      <TextField
        label="Inspection notes"
        value={values[notesField] ?? ''}
        onChange={event => onTextChange(notesField, event.target.value)}
        multiline
        minRows={2}
        maxRows={5}
      />
    </FieldGrid>
  </FormSection>
);

const CreateNewReport = ({ onSave, loading = false, error = null }: CreateNewReportProps) => {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<PurchaseReportFormValues>(initialFormState);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [createdBy] = useState(getCreatedBy);
  const [clientType, setClientType] = useState<ClientType>('new');
  const [clientSearchQuery, setClientSearchQuery] = useState('');
  const [clientSearchError, setClientSearchError] = useState<string | null>(null);
  const [clientSearchLoading, setClientSearchLoading] = useState(false);
  const { createInspectionAndPDF } = useReports();
  const saving = loading || isSaving;

  const handleOpen = () => {
    setValues(initialFormState);
    setSubmitError(null);
    setSuccessMessage(null);
    setClientType('new');
    setClientSearchQuery('');
    setClientSearchError(null);
    setOpen(true);
  };

  const handleClose = () => {
    if (saving) return;
    setOpen(false);
    setValues(initialFormState);
    setSubmitError(null);
    setClientSearchError(null);
  };

  const handleClientTypeChange = (type: ClientType) => {
    setClientType(type);
    setClientSearchError(null);
    setClientSearchQuery('');

    if (type === 'new') {
      setValues(previous => ({
        ...previous,
        clientName: '',
        clientLastname: '',
        clientPhone: '',
      }));
    }
  };

  const handleSearchClient = async () => {
    setClientSearchError(null);
    setSubmitError(null);
    const query = clientSearchQuery.trim();

    if (!query) {
      setClientSearchError('Enter a client name or phone number to search.');
      return;
    }

    try {
      setClientSearchLoading(true);
      const response = await fetch(
        `${API_BASE_URL}${CLIENTS_ROUTE}/search?name=${encodeURIComponent(query)}&phone=${encodeURIComponent(query)}`
      );
      if (!response.ok) throw new Error('Client not found.');

      const client = getClientSearchResult(await response.json());
      if (!client) throw new Error('No matching client information was returned.');

      setValues(previous => ({
        ...previous,
        clientName: client.clientName || previous.clientName,
        clientLastname: client.clientLastname || previous.clientLastname,
        clientPhone: client.clientPhone || previous.clientPhone,
      }));
    } catch (searchError: unknown) {
      setClientSearchError(
        searchError instanceof Error ? searchError.message : 'Failed to retrieve client information.'
      );
    } finally {
      setClientSearchLoading(false);
    }
  };

  const handleTextChange = (field: TextFieldName, value: string) => {
    setValues(previous => ({ ...previous, [field]: value }));
  };

  const handleYearChange = (value: string) => {
    setValues(previous => ({
      ...previous,
      year: value ? Number(value) : undefined,
    }));
  };

  const handleSubmit = async () => {
    setSubmitError(null);
    const requiredFields: Array<keyof PurchaseReportFormValues> = [
      'clientName',
      'clientLastname',
      'make',
      'model',
      'plate',
    ];
    const missingRequiredField = requiredFields.some(field => !values[field]?.toString().trim());

    if (missingRequiredField) {
      setSubmitError('Complete all required fields: client first and last name, make, model, and plate.');
      return;
    }

    const payload: PurchaseReportFormValues = {
      ...values,
      clientName: values.clientName?.trim(),
      clientLastname: values.clientLastname?.trim(),
      make: values.make?.trim(),
      model: values.model?.trim(),
      plate: values.plate?.trim(),
      createdBy,
    };

    try {
      setIsSaving(true);
      const pdfBlob = await createInspectionAndPDF(payload);

      if (pdfBlob.size > 0) {
        const downloadUrl = URL.createObjectURL(pdfBlob);
        const link = document.createElement('a');
        const safePlate = payload.plate?.replace(/[^a-zA-Z0-9_-]/g, '-') || 'inspection-report';
        link.href = downloadUrl;
        link.download = `${safePlate}.pdf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
      }

      onSave?.(payload);
      setSuccessMessage(
        pdfBlob.size > 0
          ? 'Report saved and PDF downloaded successfully.'
          : 'Report saved successfully. The PDF was not available to download.'
      );
      setValues(initialFormState);
      setOpen(false);
    } catch (saveError: unknown) {
      setSubmitError(saveError instanceof Error ? saveError.message : 'Failed to save report.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpen}>
        Create New Report
      </Button>

      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth="md"
        scroll="paper"
        aria-labelledby="create-report-title"
      >
        <DialogTitle
          id="create-report-title"
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}
        >
          <Box>
            <Typography variant="h5" component="span" fontWeight={600}>
              New Purchase Report
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Add client and vehicle details, then record the inspection.
            </Typography>
          </Box>
          <IconButton aria-label="Close report form" onClick={handleClose} disabled={saving}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={{ bgcolor: 'action.hover' }}>
          <Box
            component="form"
            id="create-report-form"
            onSubmit={event => {
              event.preventDefault();
              void handleSubmit();
            }}
            noValidate
          >
            <Stack spacing={2}>
              {submitError && <Alert severity="error">{submitError}</Alert>}
              {error && <Alert severity="error">{error}</Alert>}

              <FormSection
                title="Client information"
                description="Choose a new or existing client, then confirm their contact details."
              >
                <RadioGroup
                  row
                  value={clientType}
                  onChange={event => handleClientTypeChange(event.target.value as ClientType)}
                  aria-label="Client type"
                >
                  <FormControlLabel value="new" control={<Radio />} label="New client" />
                  <FormControlLabel value="registered" control={<Radio />} label="Registered client" />
                </RadioGroup>

                {clientType === 'registered' && (
                  <Stack spacing={1}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="stretch">
                      <TextField
                        label="Search by name or phone"
                        value={clientSearchQuery}
                        onChange={event => setClientSearchQuery(event.target.value)}
                        onKeyDown={event => {
                          if (event.key === 'Enter') {
                            event.preventDefault();
                            void handleSearchClient();
                          }
                        }}
                        fullWidth
                      />
                      <Button
                        variant="outlined"
                        onClick={() => void handleSearchClient()}
                        disabled={clientSearchLoading || saving}
                        sx={{ minWidth: { sm: 120 } }}
                      >
                        {clientSearchLoading ? <CircularProgress size={20} /> : 'Search'}
                      </Button>
                    </Stack>
                    {clientSearchError && <Alert severity="warning">{clientSearchError}</Alert>}
                  </Stack>
                )}

                <FieldGrid>
                  <TextField
                    label="First name"
                    value={values.clientName ?? ''}
                    onChange={event => handleTextChange('clientName', event.target.value)}
                    required
                    autoComplete="given-name"
                  />
                  <TextField
                    label="Last name"
                    value={values.clientLastname ?? ''}
                    onChange={event => handleTextChange('clientLastname', event.target.value)}
                    required
                    autoComplete="family-name"
                  />
                  <TextField
                    label="Phone number"
                    value={values.clientPhone ?? ''}
                    onChange={event => handleTextChange('clientPhone', event.target.value)}
                    autoComplete="tel"
                    sx={{ gridColumn: { sm: '1 / -1' } }}
                  />
                </FieldGrid>
              </FormSection>

              <FormSection
                title="Vehicle information"
                description="Fields marked with * are required to create a report."
              >
                <FieldGrid>
                  <TextField
                    select
                    label="Make"
                    value={values.make ?? ''}
                    onChange={event => handleTextChange('make', event.target.value)}
                    required
                  >
                    <MenuItem value="">Select make</MenuItem>
                    {carBrands.map(brand => (
                      <MenuItem key={brand} value={brand}>{brand}</MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    label="Model"
                    value={values.model ?? ''}
                    onChange={event => handleTextChange('model', event.target.value)}
                    required
                  />
                  <TextField
                    label="Year"
                    type="number"
                    value={values.year ?? ''}
                    onChange={event => handleYearChange(event.target.value)}
                    inputProps={{ min: 1886, max: new Date().getFullYear() + 1 }}
                  />
                  <TextField
                    label="Plate number"
                    value={values.plate ?? ''}
                    onChange={event => handleTextChange('plate', event.target.value)}
                    required
                  />
                  <TextField
                    label="VIN / serial number"
                    value={values.vin ?? ''}
                    onChange={event => handleTextChange('vin', event.target.value)}
                    inputProps={{ maxLength: 17 }}
                  />
                  <TextField
                    label="Mileage"
                    value={values.mileage ?? ''}
                    onChange={event => handleTextChange('mileage', event.target.value)}
                    inputProps={{ inputMode: 'numeric' }}
                  />
                </FieldGrid>
              </FormSection>

              <InspectionSection
                title="Engine"
                conditionField="engineCondition"
                notesField="engineNotes"
                values={values}
                onTextChange={handleTextChange}
                onConditionChange={(field, value) => handleTextChange(field, value)}
              />
              <InspectionSection
                title="Brakes"
                conditionField="brakeCondition"
                notesField="brakeNotes"
                values={values}
                onTextChange={handleTextChange}
                onConditionChange={(field, value) => handleTextChange(field, value)}
              />
              <InspectionSection
                title="Suspension"
                conditionField="suspensionCondition"
                notesField="suspensionNotes"
                values={values}
                onTextChange={handleTextChange}
                onConditionChange={(field, value) => handleTextChange(field, value)}
              />

              <FormSection title="Other components">
                <FieldGrid>
                  <TextField
                    label="Body / exterior"
                    value={values.body ?? ''}
                    onChange={event => handleTextChange('body', event.target.value)}
                  />
                  <TextField
                    label="Interior"
                    value={values.interior ?? ''}
                    onChange={event => handleTextChange('interior', event.target.value)}
                  />
                  <TextField
                    label="Tires"
                    value={values.tires ?? ''}
                    onChange={event => handleTextChange('tires', event.target.value)}
                  />
                </FieldGrid>
              </FormSection>

              <FormSection title="Report summary" description="Summarize the overall condition and recommendations.">
                <TextField
                  label="Conclusion"
                  value={values.conclusion ?? ''}
                  onChange={event => handleTextChange('conclusion', event.target.value)}
                  multiline
                  minRows={4}
                  maxRows={8}
                  fullWidth
                />
                <TextField label="Created by" value={createdBy} disabled fullWidth />
              </FormSection>
            </Stack>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, bgcolor: 'background.paper' }}>
          <Button onClick={handleClose} disabled={saving} startIcon={<CancelIcon />}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="create-report-form"
            variant="contained"
            disabled={saving}
            startIcon={saving ? undefined : <SaveIcon />}
          >
            {saving ? <CircularProgress size={20} color="inherit" /> : 'Save report'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(successMessage)}
        autoHideDuration={5000}
        onClose={() => setSuccessMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSuccessMessage(null)}
          severity="success"
          variant="filled"
          sx={{ width: '100%' }}
        >
          {successMessage}
        </Alert>
      </Snackbar>
    </>
  );
};

export default CreateNewReport;
