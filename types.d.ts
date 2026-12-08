import type states from "@/jsons/states.json";

type StatesMap = typeof states;
type EstadoSlugType = keyof StatesMap;
type EstadoType = StatesMap[EstadoSlugType];

type Props = {
    params: { estadoSlug: EstadoSlugType; pruebaSlug?: number };
    searchParams: { [key: string]: string | string[] | undefined };
};

export type QuestionType = {
    id: string;
    pregunta: string;
    opciones: Record<
        string,
        {
            opcion: string;
            explicacion: string;
        }
    >;
    respuesta_correcta: string;
    respuesta_usuario: string | null;
};

type ArticleType = {
    slug: string;
    title: string;
    description: string;
    datePublished: string;
    tags: string[];
};

type ArticlesType = Record<string, ArticleType>;

type ContactInfoType = {
    nombre: string;
    correo: string;
    mensaje: string;
    pagina: string;
};

type ToastType = {
    message: string;
    type: "success" | "warning" | "error";
    active: boolean;
};

type ModalsProductType = {
    showNotification: boolean;
    showProduct: boolean;
};

type UpdateOverlaysType = {
    type: "notification" | "product_details" | "all";
    status: boolean;
};

type PlanDetailsType = {
    id: string;
    name: tring;
    price: number;
    description: string;
    featured: boolean;
    ctaLabel: string;
    features: string[];
};
