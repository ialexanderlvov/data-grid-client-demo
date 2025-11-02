import Axios, { type AxiosRequestConfig } from 'axios';

import { getStoredLatency } from '../utils/latency';

export const axiosInstance = Axios.create({
	baseURL: '/',
});

axiosInstance.interceptors.request.use((config) => {
	const latency = getStoredLatency();
	if (latency !== null) {
		config.params = { ...(config.params ?? {}), latency };
	}
	return config;
});

export const axiosClient = <T>(config: AxiosRequestConfig, options?: AxiosRequestConfig): Promise<T> => {
	const source = Axios.CancelToken.source();
	const promise = axiosInstance({
		...config,
		...options,
		cancelToken: source.token,
	}).then(({ data }) => data);

	// @ts-expect-error orval expects an attached cancel method for query cancellation
	promise.cancel = () => {
		source.cancel('Query was cancelled');
	};

	return promise;
};

export type ErrorType<Error> = import('axios').AxiosError<Error>;
export type BodyType<BodyData> = BodyData;
