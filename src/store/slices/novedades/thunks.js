import axios from "axios";
import Cookies from "js-cookie";
import { BASE, NOVEDADES_CREAR, NOVEDADES_LISTAR } from "env";
import {
    setLoadingSaveNovedad,
    setNovedades,
    starLoadingNovedades,
} from "./novedadesSlice";

// 401 -> token faltante (no_session) o vencido (session_expired): mismo manejo que el resto del panel
const esSesionVencida = (error) => {
    const errorType = error?.response?.data?.error_type;
    if (error?.response?.status == 401 || errorType == "session_expired" || errorType == "no_session") {
        Cookies.remove('token');
        window.location.href = '/comunicaciones/#/error';
        return true;
    }
    return false;
};

// filtro: enviadas | vigentes | borradores | programadas | vencidas (el panel usa "enviadas")
// tipo (opcional): Lanzamientos | Promociones | Mantenimientos. Vacío = todos
export const getNovedades = (filtro = 'enviadas', tipo = '') => {
    return async (dispatch) => {

        dispatch(starLoadingNovedades(true));

        const formData = new FormData();
        formData.append('filtro', filtro);
        if (tipo) {
            formData.append('tipo', tipo);
        }

        let config = {
            method: 'post', // Todo por POST, también para leer (pedido del pentest)
            url: `${BASE}${NOVEDADES_LISTAR}`,
            data: formData,
            headers: {
                'Authorization': `Bearer ${Cookies.get('token')}`,
            },
            withCredentials: true,
        };

        try {
            const response = await axios.request(config);
            if (response.status == 200 && response.data.success) {
                dispatch(starLoadingNovedades(false));
                dispatch(setNovedades({ novedades: response.data.data.novedades || [] }));
                return "OK";
            }
            dispatch(starLoadingNovedades(false));
            dispatch(setNovedades({ novedades: 'error' }));
        } catch (error) {
            if (esSesionVencida(error)) return;
            dispatch(starLoadingNovedades(false));
            dispatch(setNovedades({ novedades: 'error' }));
        }
    };
};

export const saveNovedad = (formDataNovedad) => {
    return async (dispatch) => {

        dispatch(setLoadingSaveNovedad(true));

        let config = {
            method: 'post',
            url: `${BASE}${NOVEDADES_CREAR}`,
            data: formDataNovedad,
            headers: {
                'Authorization': `Bearer ${Cookies.get('token')}`,
            },
            withCredentials: true,
        };

        try {
            const response = await axios.request(config);
            dispatch(setLoadingSaveNovedad(false));

            if ((response.status == 200 || response.status == 201) && response.data.success) {
                return { status: "OK", data: response.data };
            }
            return { status: "ERROR", data: response.data };

        } catch (error) {
            if (esSesionVencida(error)) return { status: "SESION", data: null };
            dispatch(setLoadingSaveNovedad(false));
            // 400: el motivo viene en message y se puede mostrar tal cual
            return { status: "ERROR", data: error?.response?.data || null };
        }
    };
};
