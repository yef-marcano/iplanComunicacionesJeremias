import { TarjetaNovedad, tiposNovedad } from 'components';
import { ErrorMessage, Field, Form, Formik } from 'formik';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { saveNovedad } from 'store';
import * as Yup from 'yup';

import {
	ButtonPrimary,
	Input,
	Loader,
	SeparadorH,
	SeparadorV,
	Textarea,
	Select
} from 'componentesUI';

/* Íconos de Material Symbols disponibles para la tarjeta (minúsculas, números y "_") */
const iconOptions = [
	{ value: 'smart_toy', label: 'Asistente / bot' },
	{ value: 'campaign', label: 'Anuncio' },
	{ value: 'bolt', label: 'Rayo' },
	{ value: 'new_releases', label: 'Nuevo' },
	{ value: 'celebration', label: 'Celebración' },
	{ value: 'rocket_launch', label: 'Lanzamiento' },
	{ value: 'star', label: 'Destacado' },
	{ value: 'info', label: 'Información' },
	{ value: 'notifications', label: 'Aviso' },
	{ value: 'lightbulb', label: 'Idea / tip' },
	{ value: 'verified', label: 'Verificado' },
	{ value: 'warning', label: 'Advertencia' },
	{ value: 'construction', label: 'Mantenimiento' },
	{ value: 'build', label: 'Herramientas' },
	{ value: 'speed', label: 'Velocidad' },
	{ value: 'wifi', label: 'WiFi' },
	{ value: 'router', label: 'Router' },
	{ value: 'cloud', label: 'Cloud' },
	{ value: 'dns', label: 'Servidores' },
	{ value: 'security', label: 'Seguridad' },
	{ value: 'support_agent', label: 'Soporte' },
	{ value: 'phone_in_talk', label: 'Telefonía' },
	{ value: 'handshake', label: 'Acuerdo' },
	{ value: 'local_offer', label: 'Promoción' },
	{ value: 'payments', label: 'Pagos' },
	{ value: 'receipt_long', label: 'Facturación' },
	{ value: 'event', label: 'Evento' },
	{ value: 'schedule', label: 'Horario' },
];

const COLOR_FONDO_DEFAULT = '#FFF4F9';
const COLOR_BORDE_DEFAULT = '#FFC2DC';

const maxLengthTitulo = 150;
const maxLengthDescripcion = 500;
const maxLengthEtiqueta = 30;

const getTodayDate = () => {
	const today = new Date();
	const pad = n => String(n).padStart(2, '0');
	return `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
};

// datetime-local manda "YYYY-MM-DDTHH:mm"; el back espera "YYYY-MM-DD HH:mm"
const formatearFechaEnvio = (valor) => (valor ? valor.replace('T', ' ') : '');

// Para mostrar en el resumen
const formatearFechaVista = (valor) => {
	if (!valor) return '';
	const [dia, hora = ''] = valor.split('T');
	return hora && hora !== '00:00' ? `${dia} ${hora}` : dia;
};

const sanitizeData = (input) => {
	if (!input || typeof input !== 'string') return input;
	return input.replace(/<\/?[^>]+(>|$)/g, '').trim();
};

export const NuevaNovedad = () => {
	// Cambiar la key vuelve a montar el formulario vacío
	const [formKey, setFormKey] = useState(0);
	const [btnVolverVisible, setBtnVolverVisible] = useState(true);

	const reiniciarFormulario = () => {
		setBtnVolverVisible(true);
		setFormKey(key => key + 1);
	};

	return (
		<div className='bg-white flex-1 p-[16px] rounded-[12px] mr-0 xl:mr-[124px] flex flex-col gap-[16px]'>
			<div className='pb-[12px] border-b-[1px] border-secondary flex justify-between'>
				<p className='text-secondary texto_18_800'> Nueva novedad empresas </p>

				{btnVolverVisible && (
					<span
						className='material-symbols-outlined text-white bg-primary p-[5px] rounded-[555px] cursor-pointer'
						onClick={reiniciarFormulario}>
						delete_forever
					</span>
				)}
			</div>

			<FormularioNovedad
				key={formKey}
				reiniciarFormulario={reiniciarFormulario}
				setBtnVolverVisible={setBtnVolverVisible}
			/>
		</div>
	);
};

const FormularioNovedad = ({ reiniciarFormulario, setBtnVolverVisible }) => {
	const { user = '' } = useSelector(state => state.auth);

	const [previewNovedad, setPreviewNovedad] = useState(false);

	// 🎯 VALORES INICIALES
	const initialValues = {
		tipo: '',
		titulo: '',
		descripcion: '',
		icono: '',
		colorFondo: COLOR_FONDO_DEFAULT,
		colorBorde: COLOR_BORDE_DEFAULT,
		etiqueta: '',
		fechaDesde: `${getTodayDate()}T00:00`,
		fechaHasta: '',
		listadoDistribuccion: '',
	};

	const validationSchema = Yup.object({
		tipo: Yup.string()
			.oneOf(tiposNovedad, 'Tipo inválido')
			.required('Seleccioná un tipo'),
		titulo: Yup.string()
			.trim()
			.min(2, 'Mínimo 2 caracteres')
			.max(maxLengthTitulo, `Máximo ${maxLengthTitulo} caracteres`)
			.required('Ingresá un título'),
		descripcion: Yup.string()
			.trim()
			.max(maxLengthDescripcion, `Máximo ${maxLengthDescripcion} caracteres`)
			.test('sin-html', 'No se permite HTML', value => !/<[^>]*>/.test(value || ''))
			.required('Ingresá una descripción'),
		icono: Yup.string()
			.matches(/^[a-z0-9_]+$/, 'Ícono inválido')
			.required('Seleccioná un ícono'),
		colorFondo: Yup.string()
			.matches(/^#[0-9A-Fa-f]{6}$/, 'Color inválido')
			.required('Seleccioná un color'),
		colorBorde: Yup.string()
			.matches(/^#[0-9A-Fa-f]{6}$/, 'Color inválido')
			.required('Seleccioná un color'),
		etiqueta: Yup.string()
			.max(maxLengthEtiqueta, `Máximo ${maxLengthEtiqueta} caracteres`),
		fechaDesde: Yup.string()
			.required('Fecha requerida')
			.test('fecha-desde', 'Fecha inválida', function (value) {
				if (!value) return true;
				const desde = new Date(value);
				return !isNaN(desde) && desde >= new Date(new Date().setHours(0, 0, 0, 0));
			}),
		fechaHasta: Yup.string()
			.test('fecha-posterior', 'Fecha inválida', function (value) {
				const { fechaDesde } = this.parent;
				if (!value || !fechaDesde) return true; // Vacío = sin vencimiento
				return new Date(value) >= new Date(fechaDesde); // Mayor o IGUAL
			}),
		listadoDistribuccion: Yup.string().required('Debés adjuntar un archivo'),
	});

	/** LISTA DE DISTRIBUCCIÓN */
	const [selectedListaDistribuccion, setSelectedListaDistribuccion] = useState(null);
	const listaDistribuccionInputRef = useRef(null);
	const [errorListaDistribuccion, setErrorListaDistribuccion] = useState("");
	const [listaDistribuccionPreviewUrl, setListaDistribuccionPreviewUrl] = useState(null);

	// Limpiar URL cuando se desmonte el componente:
	useEffect(() => {
		return () => {
			if (listaDistribuccionPreviewUrl) {
				URL.revokeObjectURL(listaDistribuccionPreviewUrl);
			}
		};
	}, [listaDistribuccionPreviewUrl]);

	const triggerListaDistribuccion = () => {
		listaDistribuccionInputRef.current?.click();
	};

	const handleListaDistribuccion = (event, setFieldValue) => {
		const file = event.target.files[0];

		if (!file) return;

		if (listaDistribuccionPreviewUrl) {
			URL.revokeObjectURL(listaDistribuccionPreviewUrl);  // ← Limpiar URL anterior
		}

		// Validar que sea CSV
		if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
			setErrorListaDistribuccion("Tipo de archivo no permitido. Solo: CSV");
			setSelectedListaDistribuccion(null);
			setFieldValue('listadoDistribuccion', '');
			return;
		}

		// Validar tamaño (15MB = 15 * 1024 * 1024 bytes)
		const maxSize = 15 * 1024 * 1024;
		if (file.size > maxSize) {
			setErrorListaDistribuccion("El archivo es muy grande. Máximo 15MB");
			setSelectedListaDistribuccion(null);
			setFieldValue('listadoDistribuccion', '');
			return;
		}

		// Guardar archivo
		setSelectedListaDistribuccion(file);
		setListaDistribuccionPreviewUrl(URL.createObjectURL(file));

		// Actualizar Formik con el nombre
		setFieldValue('listadoDistribuccion', file.name);

		setErrorListaDistribuccion("");
	};

	const onSubmit = async () => {
		setPreviewNovedad(true);
	};

	return (
		<Formik
			initialValues={initialValues}
			validationSchema={validationSchema}
			onSubmit={onSubmit}>
			{({ values, setFieldValue }) => (
				<Form>
					{!previewNovedad ? (
						<div className='bg-bg_primary flex flex-1 flex-col p-[16px] rounded-[12px] pt-[16px] gap-[16px]'>

							<div className='pb-[12px] border-b-[1px] border-tertiary'>
								<p className='text-primary texto_20_500'>Novedad empresas</p>
							</div>

							{/** TIPO */}
							<div className='relative max-w-[450px]'>
								<div className='flex items-end gap-[12px]'>
									<Field name='tipo'>
										{({ field }) => (
											<Select
												field={field}
												label='Tipo de novedad'>
												<option value=''>
													Seleccionar...
												</option>
												{tiposNovedad.map(tipo => (
													<option key={tipo} value={tipo}>
														{tipo}
													</option>
												))}
											</Select>
										)}
									</Field>
								</div>

								<ErrorMessage
									name='tipo'
									component='span'
									className='text-red-500 text-sm absolute left-[12px]'
								/>
							</div>

							<div className='flex flex-col'></div>

							{/** TÍTULO */}
							<div className='w-[100%] relative'>
								<Field name='titulo'>
									{({ field, form }) => (
										<Input
											field={field}
											label='Título'
											placeholder='Ingresá...'
											onChange={(e) => form.setFieldValue(field.name, e.target.value)}
										/>
									)}
								</Field>

								<ErrorMessage
									name='titulo'
									component='span'
									className='text-red-500 text-sm absolute left-[12px]'
								/>

								<div className='flex justify-end pr-[8px] pt-[4px] items-end absolute w-full'>
									<span className={`texto_12_500 ${values.titulo.length > maxLengthTitulo ? 'text-red-500' : 'text-tertiary'}`}>
										{values.titulo.length}/{maxLengthTitulo}
									</span>
								</div>
							</div>

							<div className='flex flex-col'></div>

							{/** DESCRIPCIÓN */}
							<div className='w-[100%] relative'>
								<Field name='descripcion'>
									{({ field, form }) => (
										<Textarea
											field={field}
											label='Descripción'
											placeholder='Escribí la descripción...'
											rows={4}
											onChange={(e) => form.setFieldValue(field.name, e.target.value)}
										/>
									)}
								</Field>

								<ErrorMessage
									name='descripcion'
									component='span'
									className='text-red-500 text-sm absolute left-[12px]'
								/>

								<div className='flex justify-end pr-[8px] pt-[4px] items-end w-full'>
									<span className={`texto_12_500 ${values.descripcion.length > maxLengthDescripcion ? 'text-red-500' : 'text-tertiary'}`}>
										{values.descripcion.length}/{maxLengthDescripcion}
									</span>
								</div>
							</div>

							<SeparadorH separador='0' />

							{/* ÍCONO / ETIQUETA */}
							<div className='flex flex-col xl:flex-row items-center xl:items-end gap-[12px]'>

								{/** ÍCONO */}
								<div className='relative w-full'>
									<div className='flex items-end gap-[12px]'>
										<Field name='icono'>
											{({ field }) => (
												<Select
													field={field}
													label='Ícono'>
													<option value=''>
														Seleccionar...
													</option>
													{iconOptions.map(option => (
														<option key={option.value} value={option.value}>
															{option.label} ({option.value})
														</option>
													))}
												</Select>
											)}
										</Field>

										{/* PREVIEW DEL ÍCONO */}
										<div className='flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full bg-white border-[1px] border-bg_secondary'>
											<span className={`material-symbols-outlined ${values.icono ? 'text-primary' : 'text-bg_secondary'}`}>
												{values.icono || 'help'}
											</span>
										</div>
									</div>

									<ErrorMessage
										name='icono'
										component='span'
										className='text-red-500 text-sm absolute left-[12px]'
									/>
								</div>

								<SeparadorV
									height='60'
									separador='0'
								/>

								{/** ETIQUETA */}
								<div className='relative w-full'>
									<Field name='etiqueta'>
										{({ field, form }) => (
											<Input
												field={field}
												label='Etiqueta (opcional)'
												placeholder='Ej: HOY, NUEVO'
												onChange={(e) => form.setFieldValue(field.name, e.target.value)}
											/>
										)}
									</Field>

									<ErrorMessage
										name='etiqueta'
										component='span'
										className='text-red-500 text-sm absolute left-[12px]'
									/>

									<div className='flex justify-end pr-[8px] pt-[4px] items-end absolute w-full'>
										<span className={`texto_12_500 ${values.etiqueta.length > maxLengthEtiqueta ? 'text-red-500' : 'text-tertiary'}`}>
											{values.etiqueta.length}/{maxLengthEtiqueta}
										</span>
									</div>
								</div>
							</div>

							<div className='flex flex-col'></div>

							{/* COLORES / DESDE / HASTA */}
							<div className='flex flex-col xl:flex-row items-center xl:items-end gap-[12px]'>

								<CampoColor
									name='colorFondo'
									label='Color de fondo'
									value={values.colorFondo}
									setFieldValue={setFieldValue}
								/>

								<CampoColor
									name='colorBorde'
									label='Color de borde'
									value={values.colorBorde}
									setFieldValue={setFieldValue}
								/>

								<SeparadorV
									height='60'
									separador='0'
								/>

								{/** DESDE */}
								<div className='relative w-full xl:w-auto'>
									<div className='flex flex-col'>
										<label className='texto_12_500 text-secondary pl-[12px] px-[1px]'>
											Desde:
										</label>

										<Field
											type='datetime-local'
											name='fechaDesde'
											className='calendar-primary texto_16_500 text-secondary pl-[12px] pr-[12px] rounded-[8px] h-[44px] border-[1px] border-bg_secondary focus:border-secondary focus:border-[2px] focus:outline-none w-full xl:w-[230px]'
										/>
									</div>

									<ErrorMessage
										name='fechaDesde'
										component='span'
										className='text-red-500 text-sm absolute left-[12px]'
									/>
								</div>

								{/** HASTA */}
								<div className='relative w-full xl:w-auto'>
									<div className='flex flex-col'>
										<label className='texto_12_500 text-secondary pl-[12px] px-[1px]'>
											Hasta (opcional):
										</label>

										<Field
											type='datetime-local'
											name='fechaHasta'
											className='calendar-primary texto_16_500 text-secondary pl-[12px] pr-[12px] rounded-[8px] h-[44px] border-[1px] border-bg_secondary focus:border-secondary focus:border-[2px] focus:outline-none w-full xl:w-[230px]'
										/>
									</div>

									<ErrorMessage
										name='fechaHasta'
										component='span'
										className='text-red-500 text-sm absolute left-[12px]'
									/>
								</div>
							</div>

							<div className='flex flex-col'></div>
							<SeparadorH separador='0' />

							{/** VISTA PREVIA DE LA TARJETA */}
							<div className='flex flex-col gap-[4px]'>
								<label className='texto_12_500 text-secondary pl-[12px] px-[1px]'>
									Vista previa
								</label>
								<div className='bg-white p-[16px] rounded-[8px] border-[1px] border-bg_secondary'>
									<TarjetaNovedad
										titulo={values.titulo}
										descripcion={values.descripcion}
										icono={values.icono}
										colorFondo={values.colorFondo}
										colorBorde={values.colorBorde}
										etiqueta={values.etiqueta.trim()}
									/>
								</div>
								<p className='texto_12_500 text-tertiary pl-[12px]'>
									Sin hasta, la novedad no vence. Sin etiqueta, no se muestra el badge.
								</p>
							</div>

							<SeparadorH separador='0' />

							{/** ARCHIVO DE DISTRIBUCCIÓN */}
							<div className='flex flex-col'>
								<label className='texto_12_500 text-secondary pl-[12px] px-[1px]'>
									Lista de distribución (CSV con números de cliente en la primera columna)
								</label>
								<input
									type="file"
									ref={listaDistribuccionInputRef}
									style={{ display: 'none' }}
									accept=".csv"
									onChange={(event) => handleListaDistribuccion(event, setFieldValue)}
								/>

								<div className='flex flex-col xl:flex-row gap-2'>
									{/* INPUT */}
									<div className='relative w-full'>
										<Field
											type='text'
											placeholder={'Subir archivo..'}
											readOnly
											name='listadoDistribuccion'
											className='texto_16_500 text-tertiary pl-[12px] pr-[40px] rounded-[8px] h-[44px] border-[1px] border-bg_secondary focus:border-secondary focus:border-[2px] focus:outline-none w-full placeholder:text-tertiary placeholder:opacity-70 cursor-default'
											onFocus={e => e.target.blur()} // ← Quita el focus inmediatamente
											style={{ caretColor: 'transparent' }} // ← Oculta el cursor de texto
										/>
										<span className='text-red-500 text-sm mt-1 absolute left-[12px] bottom-[-20px]' >{errorListaDistribuccion}</span>
										{!errorListaDistribuccion && (
											<ErrorMessage
												name='listadoDistribuccion'
												component='span'
												className='text-red-500 text-sm mt-1 absolute left-[12px] bottom-[-20px]'
											/>
										)}
									</div>

									{/* BOTÓN BUSCAR */}
									<ButtonPrimary texto={values.listadoDistribuccion == "" ? 'BUSCAR' : "REEMPLAZAR"} click={triggerListaDistribuccion} />
								</div>
							</div>

							<div className='flex flex-col'></div>
							<SeparadorH separador='0' />

							{/** BOTON SUMMIT */}
							<div className='flex justify-end'>
								<ButtonPrimary
									texto='RESUMEN'
									type='submit'
								/>
							</div>

						</div>
					) : (

						// COMPONENTE PREVIEW
						<PreviewNovedad
							values={values}
							nombre={user || 'Sin nombre'}
							selectedListaDistribuccion={selectedListaDistribuccion}
							listaDistribuccionPreviewUrl={listaDistribuccionPreviewUrl}
							formulario={setPreviewNovedad}
							reiniciarFormulario={reiniciarFormulario}
							setBtnVolverVisible={setBtnVolverVisible}
						/>
					)}
				</Form>
			)}
		</Formik>
	);
};

/* Selector de color: <input type="color"> + valor hex */
const CampoColor = ({ name, label, value, setFieldValue }) => {
	return (
		<div className='relative w-full xl:w-auto'>
			<div className='flex flex-col'>
				<label className='texto_12_500 text-secondary pl-[12px] px-[1px]'>
					{label}
				</label>

				<div className='flex items-center gap-[8px] bg-white rounded-[8px] h-[44px] border-[1px] border-bg_secondary pl-[6px] pr-[12px] w-full xl:w-[160px]'>
					<input
						type='color'
						name={name}
						value={value}
						onChange={e => setFieldValue(name, e.target.value.toUpperCase())}
						className='h-[32px] w-[40px] shrink-0 cursor-pointer rounded-[6px] border-0 bg-transparent p-0'
					/>
					<span className='texto_16_500 text-secondary uppercase'>{value}</span>
				</div>
			</div>

			<ErrorMessage
				name={name}
				component='span'
				className='text-red-500 text-sm absolute left-[12px]'
			/>
		</div>
	);
};

export const PreviewNovedad = ({
	values,
	nombre = '',
	selectedListaDistribuccion,
	listaDistribuccionPreviewUrl,
	formulario,
	reiniciarFormulario,
	setBtnVolverVisible,
}) => {
	const dispatch = useDispatch();
	const { isLoadingSaveNovedad } = useSelector(state => state.novedades);

	const [statusRespuesta, setStatusRespuesta] = useState(null);
	const [respuesta, setRespuesta] = useState(null);

	const etiqueta = sanitizeData(values.etiqueta) || '';

	const enviarNovedad = async () => {

		// Crear FormData completo al momento del envío
		const completeFormData = new FormData();

		completeFormData.append('tipo', values.tipo);
		completeFormData.append('titulo', sanitizeData(values.titulo));
		completeFormData.append('descripcion', sanitizeData(values.descripcion));
		completeFormData.append('icono', values.icono);
		completeFormData.append('color_fondo', values.colorFondo.toUpperCase());
		completeFormData.append('color_borde', values.colorBorde.toUpperCase());
		completeFormData.append('desde', formatearFechaEnvio(values.fechaDesde));

		// Opcionales: si van vacíos no se envían
		if (etiqueta) {
			completeFormData.append('etiqueta', etiqueta);
		}
		if (values.fechaHasta) {
			completeFormData.append('hasta', formatearFechaEnvio(values.fechaHasta));
		}

		if (selectedListaDistribuccion) {
			completeFormData.append('fileData', selectedListaDistribuccion);
		}

		setBtnVolverVisible(false);

		const resultado = await dispatch(saveNovedad(completeFormData));

		if (resultado.status == "SESION") return; // ya redirigió a sesión expirada

		setStatusRespuesta(resultado.status);
		setRespuesta(resultado.data);
	};

	const modificarNovedad = () => {
		setBtnVolverVisible(true);
		formulario(false);
	};

	return (
		<>
			{statusRespuesta == null
				?
				<div>

					<div className='pb-[8px] mb-[8px]'>
						<p className='text-primary texto_20_500'>
							Resumen: Novedad empresas · {values.tipo}
						</p>
					</div>

					<div className='bg-bg_primary p-[16px] rounded-[12px]'>

						<div className='flex items-center justify-between w-full'>
							<div className='flex flex-wrap items-center gap-2 text-bg_secondary'>
								<p className='text-secondary texto_16_800'>{formatearFechaVista(values.fechaDesde)}</p> |
								<p className='text-secondary texto_16_800'>
									{values.fechaHasta ? formatearFechaVista(values.fechaHasta) : 'Sin vencimiento'}
								</p> |
								<p className='flex items-center gap-3 text-tertiary texto_16_600'>
									<span className='material-symbols-outlined'>id_card</span> {nombre}
								</p>
							</div>
						</div>

						<div className='flex flex-col mt-4 gap-[8px] rounded-[8px]'>
							<TarjetaNovedad
								titulo={values.titulo.trim()}
								descripcion={values.descripcion.trim()}
								icono={values.icono}
								colorFondo={values.colorFondo}
								colorBorde={values.colorBorde}
								etiqueta={etiqueta}
							/>
						</div>
					</div>

					{selectedListaDistribuccion &&
						<div className='flex items-center justify-between mt-3'>
							<div className='text-tertiary'>
								<p className='texto_14_500'>Lista de distribución</p>
								<p className='texto_16_500'>{selectedListaDistribuccion.name}</p>
							</div>
							<a href={listaDistribuccionPreviewUrl} download={selectedListaDistribuccion.name}>
								<div className='w-[34px] h-[34px] rounded-full bg-primary text-white flex items-center justify-center hover:bg-bg_secondary cursor-pointer'>
									<span className='material-symbols-outlined'>arrow_circle_down</span>
								</div>
							</a>
						</div>
					}

					<div className='flex flex-col'></div>
					<SeparadorH separador='8' />

					{isLoadingSaveNovedad
						? <>
							<div className='bg-tertiary p-[8px] flex items-center justify-center rounded-[12px] gap-[8px]'>
								<Loader color="white" size="34" />
								<p className='text-white texto_20_600'> Enviando novedad, esperá por favor... </p>
							</div>
						</>
						: <>
							<div className='flex flex-col lg:flex-row mt-[16px] justify-between gap-[8px]'>
								<ButtonPrimary texto='EDITAR' click={modificarNovedad} />
								<ButtonPrimary texto='ENVIAR NOVEDAD' click={enviarNovedad} />
							</div>
						</>
					}
				</div>

				: statusRespuesta == "OK"

					?
					<>
						<div className='flex flex-col items-center justify-center p-[8px] rounded-[12px] bg-[#6FDD58] gap-[4px]'>
							<div className='flex items-center justify-center gap-[8px]'>
								<span className='material-symbols-outlined text-white'>sentiment_satisfied</span>
								<p className='text-white texto_20_600'> {respuesta?.message || 'Novedad creada exitosamente'} </p>
							</div>
							{respuesta?.data?.clientes_cargados !== undefined && (
								<p className='text-white texto_16_600'>
									Clientes cargados: {respuesta.data.clientes_cargados}
									{respuesta.data.lineas_descartadas > 0 && ` · Líneas descartadas del CSV: ${respuesta.data.lineas_descartadas}`}
								</p>
							)}
						</div>

						<div className='flex flex-col lg:flex-row mt-[16px] justify-end gap-[8px]'>
							<ButtonPrimary
								texto='TERMINAR'
								click={reiniciarFormulario}
							/>
						</div>
					</>

					:
					<>
						<div className='flex flex-col items-center justify-center p-[8px] rounded-[12px] bg-[#FF8661] gap-[4px]'>
							<div className='flex items-center justify-center gap-[8px]'>
								<span className='material-symbols-outlined text-white'>sentiment_sad</span>
								<p className='text-white texto_20_600'> Lo sentimos, no se pudo enviar la novedad </p>
							</div>
							{respuesta?.message && (
								<p className='text-white texto_16_600 text-center'> {respuesta.message} </p>
							)}
						</div>

						<div className='flex flex-col lg:flex-row mt-[16px] justify-between gap-[8px]'>
							{/* EDITAR vuelve al formulario con los datos cargados (ej. título duplicado) */}
							<ButtonPrimary texto='EDITAR' click={modificarNovedad} />
							<ButtonPrimary
								texto='TERMINAR'
								click={reiniciarFormulario}
							/>
						</div>
					</>
			}
		</>
	);
};
