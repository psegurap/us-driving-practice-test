"use client";

import { Transition } from "@headlessui/react";
import { EstadoType, ModalsProductType } from "@/types";

export default function Notification({
    estado,
    showOverlays,
    updateOverlays,
}: {
    estado: EstadoType;
    showOverlays: ModalsProductType;
    updateOverlays: (changes: ModalsProductType) => void;
}) {
    return (
        <>
            {/* Global notification live region, render this permanently at the end of the document */}
            <div
                aria-live="assertive"
                className="pointer-events-none fixed bottom-5 right-5 z-50 w-full flex items-end px-4 py-6 sm:items-start sm:p-6"
            >
                <div className="flex w-full flex-col items-center space-y-4 sm:items-end">
                    {/* Notification panel, dynamically insert this into the live region when it needs to be displayed */}
                    <Transition show={showOverlays.showNotification}>
                        <div className="pointer-events-auto flex w-full max-w-md divide-x divide-gray-200 rounded-lg bg-white shadow-lg outline-1 outline-black/5 transition data-closed:opacity-0 data-enter:transform data-enter:duration-300 data-enter:ease-out data-closed:data-enter:translate-y-2 data-leave:duration-100 data-leave:ease-in data-closed:data-enter:sm:translate-x-2 data-closed:data-enter:sm:translate-y-0 dark:divide-white/10 dark:bg-gray-800 dark:-outline-offset-1 dark:outline-white/10">
                            <div className="flex w-0 flex-1 items-center p-4">
                                <div className="w-full">
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                                        Pase de 30 Días · {estado.name}
                                    </p>
                                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                        Desbloquea explicaciones en español y
                                        simulacros reales del DMV. Pago único.
                                    </p>
                                </div>
                            </div>
                            <div className="flex">
                                <div className="flex flex-col divide-y divide-gray-200 dark:divide-white/10">
                                    <div className="flex h-0 flex-1">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                updateOverlays({
                                                    showNotification: false,
                                                    showProduct: true,
                                                });
                                            }}
                                            className="flex w-full items-center justify-center rounded-none rounded-tr-lg px-4 py-3 text-sm font-medium text-cyan-700 hover:text-cyan-600 focus:z-10 focus:outline-2 focus:outline-cyan-500 dark:text-cyan-400 dark:hover:text-cyan-300 dark:focus:outline-cyan-400"
                                        >
                                            Ver pase
                                        </button>
                                    </div>
                                    <div className="flex h-0 flex-1">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                updateOverlays({
                                                    showNotification: false,
                                                    showProduct: false,
                                                });
                                            }}
                                            className="flex w-full items-center justify-center rounded-none rounded-br-lg px-4 py-3 text-sm font-medium text-gray-700 hover:text-gray-500 focus:outline-2 focus:outline-cyan-500 dark:text-gray-300 dark:hover:text-white dark:focus:outline-cyan-400"
                                        >
                                            Cerrar
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Transition>
                </div>
            </div>
        </>
    );
}
