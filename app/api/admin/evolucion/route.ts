import { NextResponse } from "next/server"

const SCRIPT_URL = process.env.APPS_SCRIPT_URL || ""

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const periodo = searchParams.get("periodo") || "dia"
    const dias = searchParams.get("dias") || "30"
    
    const url = `${SCRIPT_URL}?action=getEvolucionVentas&periodo=${periodo}&dias=${dias}`
    console.log("🔍 Llamando a Apps Script desde Vercel:", url)
    
    const res = await fetch(url, { cache: "no-store" })
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`)
    }
    
    const data = await res.json()
    return NextResponse.json(data)
  } catch (e) {
    console.error("❌ Error en API de evolucion:", e)
    return NextResponse.json({ error: "Error interno del servidor", labels: [], valores: [] }, { status: 500 })
  }
}
