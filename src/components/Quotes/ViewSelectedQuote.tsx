import type { ReactNode } from 'react';
import {
	Accordion,
	AccordionDetails,
	AccordionSummary,
	Alert,
	Box,
	Button,
	Chip,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	Divider,
	Grid,
	Paper,
	Stack,
	Typography,
} from '@mui/material';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import useQuotes from '../../hooks/UseQuotes/UseQuotes';
import type { Quote } from '../../hooks/UseQuotes/UseQuotes';

interface ViewSelectedQuoteProps {
	open: boolean;
	data: Quote | null;
	onClose: () => void;
}

const formatLabel = (key: string) =>
	key
		.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
		.replace(/[_-]/g, ' ')
		.replace(/^./, (character) => character.toUpperCase());

const formatDate = (value: string) => {
	const date = new Date(value);
	return Number.isNaN(date.getTime())
		? value
		: new Intl.DateTimeFormat('es', { dateStyle: 'medium' }).format(date);
};

const displayValue = (value: unknown, key = ''): string => {
	if (value == null || value === '') return '—';
	if (typeof value === 'boolean') return value ? 'Sí' : 'No';
	if (typeof value === 'number') return key.toLowerCase().includes('total')
		? new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC' }).format(value)
		: String(value);
	if (typeof value === 'string') {
		return /date|fecha/i.test(key) ? formatDate(value) : value;
	}
	return '';
};

const DetailValue = ({ value, label }: { value: unknown; label: string }) => {
	if (Array.isArray(value)) {
		if (!value.length) return <DetailItem label={label} value="—" />;

		if (value.every((item) => item == null || typeof item !== 'object')) {
			return (
				<Box sx={{ gridColumn: '1 / -1' }}>
					<Typography variant="caption" color="text.secondary">
						{label}
					</Typography>
					<Stack spacing={0.75} sx={{ mt: 0.5 }}>
						{value.map((item, index) => (
							<Typography key={`${label}-${index}`} variant="body2">
								• {displayValue(item)}
							</Typography>
						))}
					</Stack>
				</Box>
			);
		}

		return (
			<Box sx={{ gridColumn: '1 / -1' }}>
				<Typography variant="caption" color="text.secondary">
					{label}
				</Typography>
				<Stack spacing={1} sx={{ mt: 0.75 }}>
					{value.map((item, index) => (
						<Paper
							key={`${label}-${index}`}
							variant="outlined"
							sx={{ p: 1.5, borderRadius: 2 }}
						>
							<Typography variant="caption" color="text.secondary">
								{value.length > 1 ? `${label} ${index + 1}` : label}
							</Typography>
							{item && typeof item === 'object' && !Array.isArray(item) ? (
								<DetailFields value={item as Record<string, unknown>} />
							) : (
								<Typography variant="body2">{displayValue(item)}</Typography>
							)}
						</Paper>
					))}
				</Stack>
			</Box>
		);
	}

	if (value && typeof value === 'object') {
		return (
			<Box sx={{ gridColumn: '1 / -1' }}>
				<Typography variant="caption" color="text.secondary">
					{label}
				</Typography>
				<Paper variant="outlined" sx={{ mt: 0.75, p: 1.5, borderRadius: 2 }}>
					<DetailFields value={value as Record<string, unknown>} />
				</Paper>
			</Box>
		);
	}

	return <DetailItem label={label} value={displayValue(value, label)} />;
};

const DetailItem = ({ label, value }: { label: string; value: string }) => (
	<Box sx={{ minWidth: 0 }}>
		<Typography variant="caption" color="text.secondary" display="block">
			{label}
		</Typography>
		<Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
			{value}
		</Typography>
	</Box>
);

const DetailFields = ({ value }: { value: Record<string, unknown> }) => (
	<Grid container spacing={2} sx={{ mt: 0.25 }}>
		{Object.entries(value).map(([key, child]) => (
			<Grid
				key={key}
				size={{ xs: 12, sm: Array.isArray(child) || (child !== null && typeof child === 'object') ? 12 : 6 }}
			>
				<DetailValue value={child} label={formatLabel(key)} />
			</Grid>
		))}
	</Grid>
);

const getSectionPreview = (value: unknown) => {
	if (Array.isArray(value)) {
		const first = value[0];
		if (first && typeof first === 'object') {
			const fields = Object.values(first as Record<string, unknown>)
				.filter((item) => item == null || typeof item !== 'object')
				.map((item) => displayValue(item))
				.filter((item) => item !== '—');
			return fields.slice(0, 3).join(' · ');
		}
		return value.map((item) => displayValue(item)).filter((item) => item !== '—').slice(0, 3).join(' · ');
	}
	if (value && typeof value === 'object') {
		return Object.values(value as Record<string, unknown>)
			.filter((item) => item == null || typeof item !== 'object')
			.map((item) => displayValue(item))
			.filter((item) => item !== '—')
			.slice(0, 3)
			.join(' · ');
	}
	return displayValue(value);
};

const QuoteSection = ({
	title,
	preview,
	icon,
	children,
}: {
	title: string;
	preview: string;
	icon: ReactNode;
	children: ReactNode;
}) => (
	<Accordion
		defaultExpanded={false}
		disableGutters
		sx={{
			border: 1,
			borderColor: 'divider',
			borderRadius: '12px !important',
			'&:before': { display: 'none' },
			'& + &': { mt: 1 },
		}}
	>
		<AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ px: 2, minHeight: 68 }}>
			<Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
				<Box sx={{ color: 'primary.main', display: 'flex' }}>{icon}</Box>
				<Box sx={{ minWidth: 0 }}>
					<Typography fontWeight={700}>{title}</Typography>
					<Typography variant="body2" color="text.secondary" noWrap>
						{preview || 'Ver detalles'}
					</Typography>
				</Box>
			</Stack>
		</AccordionSummary>
		<AccordionDetails sx={{ px: 2, pt: 0, pb: 2 }}>
			<Divider sx={{ mb: 1 }} />
			{children}
		</AccordionDetails>
	</Accordion>
);

const getText = (value: unknown) => (value == null ? '' : String(value));

const ViewSelectedQuote = ({ open, data, onClose }: ViewSelectedQuoteProps) => {
	const { downloadQuoteReport, loading, error } = useQuotes({ autoFetch: false });

	const handleDownloadReport = async () => {
		if (!data?._id) return;

		const report = await downloadQuoteReport(data._id);
		const url = URL.createObjectURL(report);
		const link = document.createElement('a');
		link.href = url;
		link.download = `quote-report-${data._id}.pdf`;
		link.click();
		URL.revokeObjectURL(url);
	};

	const clientDetails = data?.ClientDetails;
	const vehicleDetails = data?.VehicleDetails;
	const diagnosticFields = data
		? Object.fromEntries(
				Object.entries(data).filter(([key]) => key.startsWith('Diagnostic')),
			)
		: {};
	const otherFields = data
		? Object.fromEntries(
				Object.entries(data).filter(
					([key]) =>
						key !== '_id' &&
						key !== 'ClientDetails' &&
						key !== 'VehicleDetails' &&
						!key.startsWith('Diagnostic'),
				),
			)
		: {};
	const clientName = getText(clientDetails?.[0]?.name);
	const vehicle = vehicleDetails?.[0];
	const vehicleName = vehicle
		? [vehicle.VehicleName, vehicle.VehicleModel, vehicle.VehicleYear]
				.filter(Boolean)
				.map(getText)
				.join(' ')
		: '';
	const diagnosticTitle = data?.DiagnosticName?.filter(Boolean).join(', ');

	return (
		<Dialog
			open={open}
			onClose={onClose}
			fullWidth
			maxWidth="md"
			slotProps={{
				paper: {
					sx: { borderRadius: 3, bgcolor: 'background.paper', color: 'text.primary' },
				},
			}}
		>
			<DialogTitle sx={{ px: { xs: 2.5, sm: 3 }, pt: 3 }}>
				<Typography variant="overline" color="primary" fontWeight={700}>
					Cotizaciones
				</Typography>
				<Typography variant="h5" fontWeight={700}>
					Detalle de cotización
				</Typography>
				<Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
					Resumen del diagnóstico y la información del vehículo.
				</Typography>
			</DialogTitle>
			<DialogContent
				dividers
				sx={{
					px: { xs: 2.5, sm: 3 },
					py: 2.5,
					bgcolor: 'background.default',
					borderColor: 'divider',
				}}
			>
				{data && (
					<Stack spacing={2}>
						<Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 3 }}>
							<Stack
								direction={{ xs: 'column', sm: 'row' }}
								justifyContent="space-between"
								spacing={2}
							>
								<Box>
									<Typography variant="h6" fontWeight={700}>
										{diagnosticTitle || 'Inspección del vehículo'}
									</Typography>
									<Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
										{[clientName, vehicleName].filter(Boolean).join(' · ') || 'Información del cliente y vehículo'}
									</Typography>
								</Box>
								{typeof data.DiagnosticValid === 'boolean' && (
									<Chip
										icon={<CheckCircleOutlineIcon />}
										label={data.DiagnosticValid ? 'Cotización válida' : 'Pendiente de revisión'}
										color={data.DiagnosticValid ? 'success' : 'default'}
										variant="outlined"
										sx={{ alignSelf: { xs: 'flex-start', sm: 'center' } }}
									/>
								)}
							</Stack>
							<Divider sx={{ my: 2 }} />
							<Grid container spacing={2}>
								{data.DiagnosticTotal != null && (
									<Grid size={{ xs: 12, sm: 4 }}>
										<DetailItem label="Total estimado" value={displayValue(data.DiagnosticTotal, 'total')} />
									</Grid>
								)}
								{data.DiagnosticTechinician && (
									<Grid size={{ xs: 12, sm: 4 }}>
										<DetailItem label="Mecánico" value={data.DiagnosticTechinician} />
									</Grid>
								)}
								{data.DiagnosticCreationDate && (
									<Grid size={{ xs: 12, sm: 4 }}>
										<DetailItem label="Fecha" value={formatDate(data.DiagnosticCreationDate)} />
									</Grid>
								)}
							</Grid>
						</Paper>

						{clientDetails && clientDetails.length > 0 && (
							<QuoteSection
								title="Datos del cliente"
								preview={getSectionPreview(clientDetails)}
								icon={<PersonOutlineIcon />}
							>
								<DetailValue value={clientDetails} label="Cliente" />
							</QuoteSection>
						)}
						{vehicleDetails && vehicleDetails.length > 0 && (
							<QuoteSection
								title="Vehículo"
								preview={getSectionPreview(vehicleDetails)}
								icon={<DirectionsCarOutlinedIcon />}
							>
								<DetailValue value={vehicleDetails} label="Información del vehículo" />
							</QuoteSection>
						)}
						{Object.keys(diagnosticFields).length > 0 && (
							<QuoteSection
								title="Diagnóstico y cotización"
								preview={diagnosticTitle || getSectionPreview(diagnosticFields)}
								icon={<BuildOutlinedIcon />}
							>
								<DetailFields value={diagnosticFields} />
							</QuoteSection>
						)}
						{Object.keys(otherFields).length > 0 && (
							<QuoteSection
								title="Información adicional"
								preview={getSectionPreview(otherFields)}
								icon={<ExpandMoreIcon />}
							>
								<DetailFields value={otherFields} />
							</QuoteSection>
						)}
						{data._id && (
							<Typography variant="caption" color="text.secondary" sx={{ px: 0.5 }}>
								N.º de cotización: {data._id}
							</Typography>
						)}
						{error && <Alert severity="error">{error}</Alert>}
					</Stack>
				)}
			</DialogContent>
			<DialogActions sx={{ px: { xs: 2.5, sm: 3 }, py: 2, gap: 1 }}>
				<Button onClick={onClose} color="inherit">
					Cerrar
				</Button>
				<Button
					onClick={handleDownloadReport}
					variant="contained"
					disabled={!data?._id || loading}
					startIcon={<BuildOutlinedIcon />}
				>
					{loading ? 'Descargando...' : 'Descargar reporte'}
				</Button>
			</DialogActions>
		</Dialog>
	);
};

export default ViewSelectedQuote;
