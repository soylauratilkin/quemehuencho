export type CategoryId = "combos" | "docenas" | "unidad" | "local";

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: CategoryId;
  popular?: boolean;
  image?: string;
};

export const categories: { id: CategoryId; label: string }[] = [
  { id: "combos", label: "Combos" },
  { id: "docenas", label: "Docenas" },
  { id: "unidad", label: "x Unidad" },
];

export const formatPrice = (price: number) => {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price).replace(/\s/g, "") // Elimina espacios
}
export type RangoEnvio = { km_min: number; km_max: number; precio: number };

// URLs de tus Google Sheets publicadas como CSV
export const MENU_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSIZsfI1fWq7zCV3Vc_u2v5A-Tgk_XxYo5P0EqjzLfC1QTcORVdkvanwuYiXxM2dQuUjB4uv_qM4GfW/pub?gid=0&single=true&output=csv";
export const CONFIG_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSIZsfI1fWq7zCV3Vc_u2v5A-Tgk_XxYo5P0EqjzLfC1QTcORVdkvanwuYiXxM2dQuUjB4uv_qM4GfW/pub?gid=1021721216&single=true&output=csv"; // Pegá la URL de la hoja Config
export const PRECIOS_ENVIO_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSIZsfI1fWq7zCV3Vc_u2v5A-Tgk_XxYo5P0EqjzLfC1QTcORVdkvanwuYiXxM2dQuUjB4uv_qM4GfW/pub?gid=1196570129&single=true&output=csv";

// Configuración por defecto (fallback)
export const DEFAULT_CONFIG = {
  telefono_delivery: "5492804272523",
  telefono_quemehuencho: "5492804007296",
  envio_minimo: 4000,
  horario_apertura_mañana: "09:30",
  horario_cierre_mañana: "12:00",
  horario_apertura_tarde: "16:30",
  horario_cierre_tarde: "20:30",
  esta_online: true,
  direccion_local: "Roque Sáenz Peña 212, Puerto Madryn",
  alias_mercadopago: "queme.huencho",
  nombre_titular_alias: "María Laura Tilkin",
};

export const PRECIOS_ENVIO = [
  { km_min: 0, km_max: 2.9, precio: 5000 },
  { km_min: 3, km_max: 4, precio: 5600 },
  { km_min: 4.1, km_max: 5.1, precio: 6100 },
  { km_min: 5.2, km_max: 6.2, precio: 6600 },
  { km_min: 6.3, km_max: 10, precio: 6700 },
];


// 3. Función que lee los precios directamente desde tu Google Sheet
export async function fetchPreciosEnvio(): Promise<RangoEnvio[]> {
  if (!PRECIOS_ENVIO_CSV_URL || PRECIOS_ENVIO_CSV_URL.includes("PEGAR_AQUI")) {
    return PRECIOS_ENVIO_FALLBACK;
  }
  try {
    // Agregamos un timestamp (?t=...) para romper la caché del navegador y que siempre traiga lo último
    const response = await fetch(`${PRECIOS_ENVIO_CSV_URL}&t=${Date.now()}`);
    const text = await response.text();
    const lines = text.split("\n").filter((line) => line.trim() !== "");
    const rangos: RangoEnvio[] = [];
    
    // Empezamos en i=1 para saltar la fila de títulos (encabezados)
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",");
      if (values.length >= 3) {
        // Reemplazamos coma por punto por si el Excel usa formato decimal latino
        const km_min = parseFloat(values[0]?.trim().replace(",", ".")) || 0;
        const km_max = parseFloat(values[1]?.trim().replace(",", ".")) || 0;
        // Eliminamos cualquier carácter que no sea número (puntos, espacios, signos $)
        const precioStr = values[2]?.trim().replace(/\D/g, "") || "0";
        const precio = parseInt(precioStr, 10) || 0;
        
        rangos.push({ km_min, km_max, precio });
      }
    }
    return rangos.length > 0 ? rangos : PRECIOS_ENVIO_FALLBACK;
  } catch (error) {
    console.error("Error fetching precios envio:", error);
    return PRECIOS_ENVIO_FALLBACK;
  }
}

// 4. Función de cálculo actualizada para recibir los rangos dinámicos
export function calcularPrecioEnvio(distanciaKm: number, rangos: RangoEnvio[]): number | null {
  const rango = rangos.find((r) => distanciaKm >= r.km_min && distanciaKm <= r.km_max);
  return rango ? rango.precio : null;
}

export const products: Product[] = [
  { id: "mezcladito-tranka", name: "mezcladitoTRANKA!", description: "6 dulce de leche + 2 choco + 2 coco + 2 mani", price: 13600, category: "combos" },
  { id: "doc-ddl", name: "Docena DDL", description: "Docena de dulce de leche", price: 12000, category: "docenas", popular: true },
  { id: "doc-choc", name: "Docena Bañados", description: "Docena de dulce de leche bañado en chocolate", price: 14400, category: "docenas" },
  { id: "uni-ddl-azu", name: "DDL con Azúcar", description: "Churro de dulce de leche con azúcar", price: 1000, category: "unidad" },
  { id: "uni-ddl-choc", name: "DDL Bañado", description: "Churro de dulce de leche bañado en chocolate", price: 1200, category: "unidad", popular: true },
  { id: "uni-fr-choc", name: "Frutos Rojos Bañado", description: "Churro de frutos rojos bañado en chocolate", price: 1300, category: "unidad" },
];

export async function fetchProductsFromGoogleSheet(csvUrl: string): Promise<Product[]> {
  try {
    const response = await fetch(csvUrl);
    const text = await response.text();
    const lines = text.split("\n").filter((line) => line.trim() !== "");
    
    const productsList: Product[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) continue;
      
      const values = line.split(",");
      if (values.length < 4) continue;

      // Categoría
      const categoriaRaw = values[0]?.trim().toLowerCase() || "";
      
      let category: CategoryId = "unidad";
      if (categoriaRaw.includes("combo") || categoriaRaw.includes("promo") || categoriaRaw.includes("mezcla")) {
        category = "combos";
      } else if (categoriaRaw.includes("doc")) {
        category = "docenas";
      } else if (categoriaRaw.includes("local") || categoriaRaw.includes("para tomar")) {
        category = "local";
      }

      // Imagen: Si empieza con http, la usa. Si no, string vacío (NUNCA undefined)
      const imageRaw = values[4]?.trim() || "";
      const image = imageRaw.startsWith("http") || imageRaw.startsWith("/") ? imageRaw : "";

      // Precio - FORZAR A NÚMERO
      const precioStr = values[3]?.trim() || "0";
      const precioLimpio = precioStr.replace(/[^\d]/g, "");
      const precio = parseInt(precioLimpio, 10) || 0;

      productsList.push({
        id: `prod-${i}`,
        name: values[1]?.trim() || "Producto",
        description: values[2]?.trim() || "",
        price: precio,
        category,
        image: image, // Siempre string: o URL válida o ""
      });
    }
    
    return productsList.filter((p) => ["combos", "docenas", "unidad", "local"].includes(p.category));
  } catch (error) {
    console.error("Error fetching menu:", error);
    return products;
  }
}
export async function fetchConfig(): Promise<typeof DEFAULT_CONFIG> {
  if (!CONFIG_CSV_URL) return DEFAULT_CONFIG;
  
  try {
    const response = await fetch(CONFIG_CSV_URL);
    const text = await response.text();
    const lines = text.split("\n").filter((line) => line.trim() !== "");
    
    const config = { ...DEFAULT_CONFIG };
    for (let i = 1; i < lines.length; i++) {
      const [clave, valor] = lines[i].split(",").map(s => s.trim());
      if (clave && valor) {
        if (clave in config) {
          if (clave === "esta_online") {
            (config as any)[clave] = valor.toLowerCase() === "true";
          } else if (clave === "envio_minimo") {
            (config as any)[clave] = parseInt(valor, 10);
          } else {
            (config as any)[clave] = valor;
          }
        }
      }
    }
    return config;
  } catch (error) {
    console.error("Error fetching config:", error);
    return DEFAULT_CONFIG;
  }
}
