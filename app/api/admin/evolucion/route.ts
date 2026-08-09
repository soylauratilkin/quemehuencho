import { NextResponse } from "next/server"

const SCRIPT_URL = process.env.APPS_SCRIPT_URL || ""

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const periodo = searchParams.get("periodo") || "dia"
    const dias = searchParams.get("dias") || "30"
    
    const res = await fetch(`${SCRIPT_URL}?action=getEvolucionVentas&periodo=${periodo}&dias=${dias}`, {
      cache: "no-store"
    })
    
    const data = await res.json()
    return NextResponse.json(data)
  } catch (e) {
    console.error("Error fetching evolucion:", e)
    return NextResponse.json({ labels: [], valores: [], periodo: "dia" }, { status: 500 })
  }
}
