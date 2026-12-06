"use client";

import { Dialog, DialogBackdrop, DialogPanel } from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { CheckIcon } from "@heroicons/react/20/solid";
import { EstadoType, ModalsProductType, PlanDetailsType } from "@/types";
import { useState } from "react";

export default function ProductDetails({
    estado,
    showOverlays,
    updateOverlays,
}: {
    estado: EstadoType;
    showOverlays: ModalsProductType;
    updateOverlays: (changes: ModalsProductType) => void;
}) {
    return (
        <Dialog
            open={showOverlays.showProduct}
            onClose={() =>
                updateOverlays({ showNotification: true, showProduct: false })
            }
            className="relative z-10"
        >
            <DialogBackdrop
                transition
                className="fixed inset-0 hidden bg-gray-500/75 transition-opacity data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in md:block"
            />

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                <div className="flex min-h-full items-stretch justify-center text-center md:items-center md:px-2 lg:px-4">
                    <DialogPanel
                        transition
                        className="flex w-full transform text-left text-base transition data-closed:translate-y-4 data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in md:my-8 md:max-w-2xl md:px-4 data-closed:md:translate-y-0 data-closed:md:scale-95 lg:max-w-4xl"
                    >
                        <div className="relative flex w-full items-center overflow-hidden bg-white px-4 pt-14 pb-8 shadow-2xl sm:px-6 sm:pt-8 md:p-6 lg:p-12">
                            <button
                                type="button"
                                onClick={() =>
                                    updateOverlays({
                                        showNotification: true,
                                        showProduct: false,
                                    })
                                }
                                className="absolute top-4 right-4 text-gray-400 hover:text-gray-500 sm:top-8 sm:right-6 md:top-6 md:right-6 lg:top-8 lg:right-8"
                            >
                                <span className="sr-only">Close</span>
                                <XMarkIcon
                                    aria-hidden="true"
                                    className="size-6"
                                />
                            </button>

                            <div className="w-full items-start gap-x-6 gap-y-8 lg:gap-x-8">
                                <div className="">
                                    <PlanComparison
                                        estado={estado}
                                        updateOverlays={updateOverlays}
                                    />
                                </div>
                            </div>
                        </div>
                    </DialogPanel>
                </div>
            </div>
        </Dialog>
    );
}

const planes: PlanDetailsType[] = [
    {
        id: "pass_30d",
        name: "Pase de 30 Días",
        price: 12.99,
        description:
            "Prepárate con confianza para aprobar tu examen escrito del DMV al primer intento.",
        featured: true,
        ctaLabel: "Obtener Pase de 30 Días",
        features: [
            "Todo lo incluido en la Práctica Gratis",
            "Explicación clara en español de cada respuesta y simulacro cronometrado estilo DMV",
            "Acceso inmediato por 30 días con enlace directo (sin crear cuenta)",
        ],
    },
    {
        id: "free",
        name: "Práctica Gratis",
        price: 0,
        description:
            "Ideal para empezar a conocer las preguntas y señales de tránsito de tu estado.",
        featured: false,
        ctaLabel: "Continuar Gratis",
        features: [
            "Calificación final y lista de preguntas que fallaste",
            "Guías y artículos básicos de manejo por estado",
        ],
    },
];

function PlanComparison({
    estado,
    updateOverlays,
}: {
    estado: EstadoType;
    updateOverlays: (changes: ModalsProductType) => void;
}) {
    // Stores user-facing error text if checkout fails
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    // Used to wait while generating stripe session
    const [isLoading, setIsloading] = useState<boolean>(false);

    async function handleCheckout() {
        setErrorMsg(null);
        setIsloading(true);

        try {
            // Ask our backend route to create a Stripe Checkout Session for `stateCode`
            const res = await fetch("/api/stripe/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ state: estado }),
            });

            const data = await res.json();

            // If the server returned an error (like 400 or 500) or no URL, show message
            if (!res.ok || !data.url) {
                setErrorMsg(
                    data.error ||
                        "No se pudo iniciar el pago. Inténtalo de nuevo.",
                );
                return;
            }

            // Send the user's browser to the Stripe-hosted payment page
            window.open(data.url, "_blank", "noopener,noreferrer");
            setIsloading(false);
        } catch {
            // Catches network/fetch failures (e.g., server down or offline)
            setErrorMsg("Error de red al iniciar el pago.");
            setIsloading(false);
        }
    }

    return (
        <div>
            <div className="mx-auto max-w-2xl text-center">
                <h1 className="mt-2 max-w-3xl dark:text-white text-3xl tracking-tight sm:text-5xl text-pretty">
                    Asegura tu examen escrito en {estado.name}
                </h1>
                <p className="mx-auto mt-6 max-w-2xl text-center text-pretty text-gray-600 sm:text-lg dark:text-gray-400">
                    Practica gratis todo lo que quieras o desbloquea el Pase de
                    30 Días con un solo pago, sin suscripciones ni cuentas.
                </p>
            </div>
            <div className="mx-auto mt-16 grid max-w-lg grid-cols-1 items-center gap-y-6 sm:mt-10 sm:gap-y-0 lg:max-w-4xl lg:grid-cols-2">
                {planes.map((plan, planInd) => (
                    <div
                        key={plan.id}
                        className={`${plan.featured ? "relative bg-white shadow-2xl dark:bg-gray-800 dark:shadow-none" : "bg-white/60 sm:mx-8 lg:mx-0 dark:bg-gray-800/50"}
                            ${
                                plan.featured
                                    ? ""
                                    : planInd === 0
                                      ? "rounded-t-3xl sm:rounded-b-none lg:rounded-tr-none lg:rounded-bl-3xl"
                                      : "sm:rounded-t-none lg:rounded-tr-3xl lg:rounded-bl-none "
                            }
                            rounded-3xl p-8 ring-1 ring-gray-900/10 sm:p-10 dark:ring-white/10`}
                    >
                        <div className="flex items-center justify-between gap-x-4">
                            <h3
                                id={plan.id}
                                className={`${plan.featured ? "text-cyan-600": ""} text-base/7 font-semibold  dark:text-cyan-400`}
                            >
                                {plan.name}
                            </h3>
                            {plan.featured ? (
                                <p className="rounded-full bg-cyan-600/10 px-2.5 py-1 text-xs/5 font-semibold text-cyan-600 dark:bg-cyan-400/10 dark:text-cyan-400">
                                    Más popular
                                </p>
                            ) : null}
                        </div>
                        <p className="mt-4 flex items-baseline gap-x-2">
                            <span className="text-5xl font-semibold tracking-tight text-gray-900 dark:text-white">
                                ${plan.price}
                            </span>
                        </p>
                        <p className="mt-6 text-base/6 text-gray-600 dark:text-gray-300">
                            {plan.description}
                        </p>
                        <ul
                            role="list"
                            className="mt-8 space-y-3 text-sm/6 text-gray-600 dark:text-gray-300"
                        >
                            {plan.features.map((feature) => (
                                <li key={feature} className="flex gap-x-3">
                                    <CheckIcon
                                        aria-hidden="true"
                                        className="h-6 w-5 flex-none text-cyan-600 dark:text-cyan-400"
                                    />
                                    {feature}
                                </li>
                            ))}
                        </ul>
                        <button
                            type="button"
                            disabled={isLoading}
                            onClick={
                                plan.featured
                                    ? handleCheckout
                                    : () =>
                                          updateOverlays({
                                              showProduct: false,
                                              showNotification: true,
                                          })
                            }
                            className={`${
                                plan.featured
                                    ? "bg-cyan-600 text-white shadow-sm hover:bg-cyan-500 dark:bg-cyan-500 dark:hover:bg-cyan-400"
                                    : "text-cyan-600 inset-ring inset-ring-cyan-500 hover:inset-ring-cyan-300 focus-visible:outline-cyan-600 dark:bg-white/10 dark:text-white dark:inset-ring-white/5 dark:hover:bg-white/20 dark:hover:inset-ring-white/5 dark:focus-visible:outline-white/75"
                            }
                                mt-8 block w-full rounded-md px-3.5 py-2.5 text-center text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 sm:mt-10 dark:focus-visible:outline-cyan-500`}
                        >
                            {isLoading && plan.featured ? (
                                <span className="flex justify-center gap-3">
                                    Por favor espere...
                                    <svg
                                        className="size-5 animate-spin border-2 border-b-gray-400 rounded-full"
                                        viewBox="0 0 24 24"
                                    ></svg>
                                </span>
                            ) : (
                                plan.ctaLabel
                            )}
                        </button>
                        {errorMsg && plan.featured && (
                            <p className="mt-3 rounded bg-red-50 p-2 text-xs text-red-700">
                                {errorMsg}
                            </p>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
