#!/usr/bin/env python3
"""
Парсер и нормализатор пунктов приёма вторсырья для г. Ижевск.

Источники:
1. Публичный API карты раздельного сбора kudasdat.ru / recyclemap.ru
   (GET /api/public/points?bbox=53.00,56.70,53.45,56.98&size=100 и детали /api/public/points/{id})
2. Верифицированные точки Ижевска (Экодома Удмуртии, пункты макулатуры, металла,
   опасных отходов, шин, техники и благотворительного приёма), геокодированные через OpenStreetMap Nominatim.

Выходной файл: src/data/izhevskPoints.json
"""

from __future__ import annotations

import json
import os
import re
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Any

IZHEVSK_BBOX = "53.00,56.70,53.45,56.98"
UA = "EcoIzhevskParser/1.0 (+https://kudasdat.ru)"
ROOT = Path(__file__).resolve().parent.parent
OUT_PATH = ROOT / "src" / "data" / "izhevskPoints.json"
CACHE_DIR = Path("/tmp/eco_izhevsk_cache")
CACHE_DIR.mkdir(parents=True, exist_ok=True)


def http_get_json(url: str) -> Any:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": UA, "Accept": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def parse_wkt_point(geom: str) -> tuple[float, float]:
    m = re.search(r"POINT\(([-0-9.]+)\s+([-0-9.]+)\)", geom or "")
    if not m:
        raise ValueError(f"Invalid WKT geom: {geom}")
    lon, lat = float(m.group(1)), float(m.group(2))
    return round(lat, 6), round(lon, 6)


def normalize_district(raw: str) -> str:
    text = raw.lower()
    if "октябрьский" in text:
        return "Октябрьский"
    if "индустриальный" in text:
        return "Индустриальный"
    if "устиновский" in text:
        return "Устиновский"
    if "первомайский" in text:
        return "Первомайский"
    if "ленинский" in text:
        return "Ленинский"
    return "Ижевск"


def reverse_geocode_district(lat: float, lon: float, cache: dict[str, str]) -> str:
    key = f"{lat:.5f},{lon:.5f}"
    if key in cache:
        return cache[key]
    url = (
        "https://nominatim.openstreetmap.org/reverse?"
        + urllib.parse.urlencode(
            {"lat": lat, "lon": lon, "format": "json", "zoom": 14, "accept-language": "ru"}
        )
    )
    try:
        data = http_get_json(url)
        addr = data.get("address", {})
        joined = " ".join(str(v) for v in addr.values()) + " " + data.get("display_name", "")
        district = normalize_district(joined)
        cache[key] = district
        time.sleep(1.05)
        return district
    except Exception:
        return "Ижевск"


def geocode_address(addr: str, cache: dict[str, dict[str, Any]]) -> dict[str, Any] | None:
    if addr in cache:
        return cache[addr]
    url = (
        "https://nominatim.openstreetmap.org/search?"
        + urllib.parse.urlencode({"q": addr, "format": "json", "limit": 1, "accept-language": "ru"})
    )
    try:
        data = http_get_json(url)
        if data:
            item = {
                "lat": round(float(data[0]["lat"]), 6),
                "lon": round(float(data[0]["lon"]), 6),
                "display": data[0].get("display_name", ""),
            }
            cache[addr] = item
            time.sleep(1.05)
            return item
    except Exception:
        pass
    return None


FRACTION_MAP = {
    "BUMAGA": "paper",
    "PLASTIK": "plastic",
    "STEKLO": "glass",
    "METALL": "metal",
    "TETRA_PAK": "tetrapak",
    "ODEZHDA": "clothes",
    "LAMPOCHKI": "bulbs",
    "KRYSHECHKI": "caps",
    "BYTOVAJA_TEHNIKA": "electronics",
    "BATAREJKI": "batteries",
    "SHINY": "tires",
    "OPASNYE_OTHODY": "hazardous",
    "INOE": "other",
}


def classify_point_kind(title: str, fractions: list[str]) -> str:
    t = title.lower()
    if "экодом" in t:
        return "ecodom"
    if "фандомат" in t:
        return "fandomat"
    if "благодарю" in t or "булавка" in t or "собор" in t:
        return "charity"
    if any(k in t for k in ["контейнер", "коробка", "бокс", "вкусвилл", "экопост"]):
        return "container"
    if any(f in fractions for f in ["metal", "tires", "paper"]) and len(fractions) <= 4:
        return "industrial"
    return "container"


def format_schedule_text(sched: list[dict[str, Any]] | None, note: str | None) -> tuple[str, list[dict[str, Any]]]:
    if not sched:
        return "Уточняйте режим работы", []
    # Check if 24/7
    if all(
        s.get("opens") == ["00:00"] and s.get("closes") == ["23:59"]
        for s in sched
    ) and len(sched) == 7:
        return "Круглосуточно (24/7)", sched

    # Group by identical intervals
    day_names = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]
    by_dow = {s["dow"]: s for s in sched}
    all_slots = [
        tuple(zip(by_dow[d].get("opens", []), by_dow[d].get("closes", [])))
        for d in range(7)
        if d in by_dow
    ]
    if len(all_slots) == 7 and len(set(all_slots)) == 1:
        slots = all_slots[0]
        if len(slots) == 2 and slots[0][1] == "14:00" and slots[1][0] == "15:00":
            base = f"Ежедневно {slots[0][0]}–{slots[1][1]} (обед 14:00–15:00)"
        else:
            base = "Ежедневно " + ", ".join(f"{o}–{c}" for o, c in slots)
    else:
        parts = []
        for d in range(7):
            if d in by_dow:
                s = by_dow[d]
                iv = ", ".join(f"{o}–{c}" for o, c in zip(s.get("opens", []), s.get("closes", [])))
                parts.append(f"{day_names[d]}: {iv}")
        base = "; ".join(parts)
    if note:
        clean_note = " ".join(note.split())
        if clean_note not in base:
            base = f"{base}. {clean_note}"
    return base, sched


def clean_kudasdat_address(pid: int, raw_addr: str, desc: str) -> str:
    if pid == 48806:
        return "г. Ижевск, ул. Пряженникова, 6А (парковка магазина «Магнит»)"
    if pid == 29718:
        return "г. Ижевск, ул. Молодёжная, 107А (парковка гипермаркета «Магнит»)"
    addr = raw_addr
    addr = re.sub(r"^Россия,\s*Удмуртская Республика,\s*Ижевск,?\s*", "г. Ижевск, ", addr)
    addr = re.sub(r"^Удмуртская Республика\s*г\.\s*Ижевск\s*", "г. Ижевск, ", addr)
    addr = re.sub(r"^Ижевск\s+", "г. Ижевск, ", addr)
    return addr.strip().rstrip(".")


def build_points() -> list[dict[str, Any]]:
    # 1. Load or fetch kudasdat.ru points
    kudasdat_cache = Path("/tmp/kudasdat_izhevsk.json")
    if kudasdat_cache.exists():
        raw_kudasdat = json.loads(kudasdat_cache.read_text(encoding="utf-8"))
    else:
        listing = http_get_json(f"https://kudasdat.ru/api/public/points?bbox={IZHEVSK_BBOX}&size=100")
        raw_kudasdat = []
        for item in listing["data"]["points"]:
            det = http_get_json(f"https://kudasdat.ru/api/public/points/{item['pointId']}")["data"]
            raw_kudasdat.append(det)
        kudasdat_cache.write_text(json.dumps(raw_kudasdat, ensure_ascii=False, indent=2), encoding="utf-8")

    # Load or init reverse geocode cache
    rev_cache_file = CACHE_DIR / "reverse_district_cache.json"
    rev_cache: dict[str, str] = json.loads(rev_cache_file.read_text(encoding="utf-8")) if rev_cache_file.exists() else {}

    geo_cache_file = Path("/tmp/geocoded_izhevsk.json")
    geo_existing: dict[str, Any] = json.loads(geo_cache_file.read_text(encoding="utf-8")) if geo_cache_file.exists() else {}

    points: list[dict[str, Any]] = []

    for det in raw_kudasdat:
        pid = det["pointId"]
        lat, lon = parse_wkt_point(det["geom"])
        fracs = []
        for f in det.get("fractions", []):
            mapped = FRACTION_MAP.get(f["name"])
            if mapped and mapped not in fracs:
                fracs.append(mapped)

        title = det["title"].strip()
        # Normalize specific known titles for clarity
        if pid == 29718:
            title = "Экодом у ТЦ «Семейный Магнит»"
        elif pid == 33655:
            title = "Экодом у ТРЦ «Талисман»"

        desc = (det.get("pointDescription") or "").strip()
        # Add known Ecodom fractions / details
        if "экодом" in title.lower():
            if "batteries" not in fracs:
                fracs.append("batteries")
        if "splat" in title.lower() and "toothbrushes" not in fracs:
            fracs.append("toothbrushes")
        if "la roche-posay" in title.lower() and "cosmetics" not in fracs:
            fracs.append("cosmetics")

        district = reverse_geocode_district(lat, lon, rev_cache)
        sched_text, sched_raw = format_schedule_text(det.get("schedule"), det.get("scheduleDescription"))
        reward = "Бесплатно"
        if "экодом" in title.lower():
            reward = "Выплата за сырьё (наличные / карта)"
        elif "фандомат" in title.lower():
            reward = "Бонусы Ecoplatform / партнёров"
        elif "благодарю" in title.lower() or "крышечки" in title.lower():
            reward = "Благотворительный проект"

        points.append({
            "id": f"kudasdat-{pid}",
            "title": title,
            "kind": classify_point_kind(title, fracs),
            "address": clean_kudasdat_address(pid, det.get("address", ""), desc),
            "district": district,
            "lat": lat,
            "lon": lon,
            "fractions": fracs,
            "description": desc,
            "scheduleText": sched_text,
            "schedule": [
                {"dow": s["dow"], "opens": s.get("opens", []), "closes": s.get("closes", [])}
                for s in sched_raw
            ],
            "reward": reward,
            "restricted": bool(det.get("restricted", False)),
            "source": "kudasdat.ru (Recyclemap)",
            "sourceUrl": f"https://kudasdat.ru/?point={pid}",
            "phone": "+7 (3412) 57-04-54" if "экодом" in title.lower() or pid == 34047 else None,
            "likes": det.get("rating", {}).get("likes", 0),
        })

    rev_cache_file.write_text(json.dumps(rev_cache, ensure_ascii=False, indent=2), encoding="utf-8")

    # 2. Enrich with verified Izhevsk locations not present in kudasdat.ru bbox dump
    extra_defs = [
        {
            "id": "izhevsk-ecodom-kambarskaya",
            "geo_key": "ecodom_kambarskaya",
            "title": "Экодом у гипермаркета «Лента»",
            "kind": "ecodom",
            "address": "г. Ижевск, ул. Камбарская, 110 (парковка у гипермаркета «Лента»)",
            "fractions": ["paper", "plastic", "glass", "metal", "tetrapak", "clothes", "caps", "electronics", "batteries"],
            "description": "Стационарный пункт сети «Экодом» Регоператора Удмуртии (ООО «САХ»).\nПринимает более 20 видов чистого сухого сырья: ПЭТ-1, ПНД-2, ПВД-4, ПП-5, плёнку, крышечки, макулатуру, картон, стекло, алюминий, жесть, тетрапак, текстиль, электролом, батарейки. Выплата вознаграждения наличными или на карту.",
            "scheduleText": "Ежедневно 10:00–20:00 (обед 14:00–15:00, тех. перерывы 11:45–12:00, 16:45–17:00)",
            "schedule": [{"dow": d, "opens": ["10:00", "15:00"], "closes": ["14:00", "20:00"]} for d in range(7)],
            "reward": "Выплата за сырьё (наличные / карта)",
            "phone": "+7 (3412) 57-04-54",
            "source": "Экодома Удмуртии / Nominatim OSM",
            "sourceUrl": "https://экодомаудмуртии.рф",
        },
        {
            "id": "izhevsk-ecodom-baranova",
            "geo_key": "ecodom_baranova",
            "title": "Экодом у ТЦ «Матрица»",
            "kind": "ecodom",
            "address": "г. Ижевск, ул. Баранова, 87А (задняя парковка ТЦ «Матрица»)",
            "fractions": ["paper", "plastic", "glass", "metal", "tetrapak", "clothes", "caps", "electronics", "batteries"],
            "description": "Стационарный пункт сети «Экодом» в Ленинском районе.\nПринимает макулатуру, пластик (маркировки 1, 2, 4, 5), плёнку, стеклотару, алюминиевые и жестяные банки, тетрапак, текстиль, электролом и батарейки. Сырьё должно быть чистым, сухим и спрессованным.",
            "scheduleText": "Ежедневно 10:00–20:00 (обед 14:00–15:00, тех. перерывы 11:45–12:00, 16:45–17:00)",
            "schedule": [{"dow": d, "opens": ["10:00", "15:00"], "closes": ["14:00", "20:00"]} for d in range(7)],
            "reward": "Выплата за сырьё (наличные / карта)",
            "phone": "+7 (3412) 57-04-54",
            "source": "Экодома Удмуртии / Nominatim OSM",
            "sourceUrl": "https://экодомаудмуртии.рф",
        },
        {
            "id": "izhevsk-ecopost-soyuznaya",
            "geo_key": "ecopost_soyuznaya",
            "title": "Экопост на ул. Союзной",
            "kind": "container",
            "address": "г. Ижевск, ул. Союзная, 6 (рядом с ТЦ Metro)",
            "fractions": ["paper", "plastic", "glass", "metal"],
            "description": "Пункт раздельного сбора вторсырья: принимает ПЭТ-бутылки, твёрдый пластик, стеклотару, алюминиевые банки и макулатуру.",
            "scheduleText": "Ежедневно 09:00–20:00 (режим уточняйте на точке)",
            "schedule": [{"dow": d, "opens": ["09:00"], "closes": ["20:00"]} for d in range(7)],
            "reward": "Бесплатно / раздельный сбор",
            "phone": None,
            "source": "Справочник Ижевска / Nominatim OSM",
            "sourceUrl": None,
        },
        {
            "id": "izhevsk-ecopost-korotkaya",
            "geo_key": "ecopost_korotkaya",
            "title": "Экопост на ул. Короткой",
            "kind": "container",
            "address": "г. Ижевск, ул. Короткая, 31А (пересечение с ул. Баранова)",
            "fractions": ["paper", "plastic", "glass", "metal"],
            "description": "Локальная точка приёма вторсырья в Ленинском районе: чистая макулатура, стекло, ПЭТ-бутылки и металл.",
            "scheduleText": "Ежедневно 09:00–19:00",
            "schedule": [{"dow": d, "opens": ["09:00"], "closes": ["19:00"]} for d in range(7)],
            "reward": "Бесплатно / приём сырья",
            "phone": None,
            "source": "Справочник Ижевска / Nominatim OSM",
            "sourceUrl": None,
        },
        {
            "id": "izhevsk-vkusvill-pushkinskaya",
            "geo_key": "vkusvill_pushkinskaya",
            "title": "Экобокс «ВкусВилл» (батарейки и крышечки)",
            "kind": "container",
            "address": "г. Ижевск, ул. Пушкинская, 157 (район ТЦ «Медведь»)",
            "fractions": ["batteries", "caps"],
            "description": "Бокс в магазине «ВкусВилл» для сбора бытовых батареек (AA, AAA, таблетки, аккумуляторы электронных устройств) и чистых пластиковых крышечек. Автомобильные аккумуляторы и ртутные лампы не принимаются.",
            "scheduleText": "Ежедневно 08:00–22:00",
            "schedule": [{"dow": d, "opens": ["08:00"], "closes": ["22:00"]} for d in range(7)],
            "reward": "Экологическая утилизация / бонусы карты лояльности (при наличии экообменника)",
            "phone": None,
            "source": "ВкусВилл Эко / Nominatim OSM",
            "sourceUrl": "https://vkusvill.ru",
        },
        {
            "id": "izhevsk-bulavka-pastuhova",
            "geo_key": "bulavka_pastuhova_41",
            "title": "Благотворительный проект «БУлавка»",
            "kind": "charity",
            "address": "г. Ижевск, ул. Пастухова, 41",
            "fractions": ["clothes"],
            "description": "Принимают чистую одежду в хорошем состоянии, пригодную для носки (до 4 пакетов/сумок за визит, в больших мешках не принимают). Вещи передаются нуждающимся семьям.",
            "scheduleText": "Вт–Пт: 10:00–19:00; Сб: 10:00–16:00; Вс–Пн: выходной",
            "schedule": [
                {"dow": 1, "opens": ["10:00"], "closes": ["19:00"]},
                {"dow": 2, "opens": ["10:00"], "closes": ["19:00"]},
                {"dow": 3, "opens": ["10:00"], "closes": ["19:00"]},
                {"dow": 4, "opens": ["10:00"], "closes": ["19:00"]},
                {"dow": 5, "opens": ["10:00"], "closes": ["16:00"]},
            ],
            "reward": "Благотворительный проект",
            "phone": None,
            "source": "Сообщество «БУлавка» / Nominatim OSM",
            "sourceUrl": None,
        },
        {
            "id": "izhevsk-sobor-udmurtskaya",
            "geo_key": "sobor_udmurtskaya_220",
            "title": "Пункт приёма вещей при Свято-Троицком соборе",
            "kind": "charity",
            "address": "г. Ижевск, ул. Удмуртская, 220",
            "fractions": ["clothes"],
            "description": "Приём чистой сезонной одежды и обуви для помощи нуждающимся и малоимущим жителям Удмуртии.",
            "scheduleText": "Ежедневно 08:00–19:00",
            "schedule": [{"dow": d, "opens": ["08:00"], "closes": ["19:00"]} for d in range(7)],
            "reward": "Благотворительность",
            "phone": None,
            "source": "Kapoosta / Nominatim OSM",
            "sourceUrl": None,
        },
        {
            "id": "izhevsk-uralvtorresurs",
            "geo_key": "uralvtorresurs",
            "title": "«Уралвторресурс» (макулатура, плёнка, пластик)",
            "kind": "industrial",
            "address": "г. Ижевск, ул. Мельничная, 47",
            "fractions": ["paper", "plastic"],
            "description": "Приём макулатуры, гофрокартона, стретч-плёнки, ПВД-плёнки, пластиковых канистр и ПЭТ-бутылок от населения и организаций.",
            "scheduleText": "Пн–Пт: 08:30–17:30; Сб–Вс: выходной",
            "schedule": [{"dow": d, "opens": ["08:30"], "closes": ["17:30"]} for d in range(5)],
            "reward": "Выплата по весу",
            "phone": None,
            "source": "Справочник переработчиков / Nominatim OSM",
            "sourceUrl": None,
        },
        {
            "id": "izhevsk-ibk-novosmirnovskaya",
            "geo_key": "ibk_novosmirnovskaya",
            "title": "Ижевская Бумажная Компания",
            "kind": "industrial",
            "address": "г. Ижевск, ул. Новосмирновская, 23",
            "fractions": ["paper"],
            "description": "Крупный приёмный пункт макулатуры в Устиновском районе: картон, офисная бумага, архивы, газеты, журналы, книги без твёрдых обложек.",
            "scheduleText": "Пн–Пт: 08:00–17:00; Сб: 09:00–14:00",
            "schedule": [
                *[{"dow": d, "opens": ["08:00"], "closes": ["17:00"]} for d in range(5)],
                {"dow": 5, "opens": ["09:00"], "closes": ["14:00"]},
            ],
            "reward": "Выплата за кг",
            "phone": None,
            "source": "Справочник Ижевска / Nominatim OSM",
            "sourceUrl": None,
        },
        {
            "id": "izhevsk-vtorproekt-saranskaya",
            "geo_key": "vtorproekt_saranskaya",
            "title": "«Вторпроект» (макулатура и архивы)",
            "kind": "industrial",
            "address": "г. Ижевск, ул. Саранская, 1А, корп. 2",
            "fractions": ["paper", "plastic"],
            "description": "Приём картона, офисной бумаги, книг, журналов, архивной документации и плёнки.",
            "scheduleText": "Пн–Пт: 08:30–17:30",
            "schedule": [{"dow": d, "opens": ["08:30"], "closes": ["17:30"]} for d in range(5)],
            "reward": "Выплата за кг",
            "phone": None,
            "source": "vtorproekt.com / Nominatim OSM",
            "sourceUrl": "https://vtorproekt.com",
        },
        {
            "id": "izhevsk-glavvtorsyrie-poima",
            "geo_key": "glavvtorsyrie_poima",
            "title": "«ГлавВторСырьё» на Пойме",
            "kind": "industrial",
            "address": "г. Ижевск, ул. Пойма, 27Б",
            "fractions": ["paper", "plastic"],
            "description": "Промышленная база приёма картона, макулатуры и полимерного сырья (плёнка, ПЭТ).",
            "scheduleText": "Пн–Пт: 08:00–17:00",
            "schedule": [{"dow": d, "opens": ["08:00"], "closes": ["17:00"]} for d in range(5)],
            "reward": "Выплата по весу",
            "phone": None,
            "source": "Справочник Ижевска / Nominatim OSM",
            "sourceUrl": None,
        },
        {
            "id": "izhevsk-eom-poima",
            "geo_key": "eom_poima",
            "title": "Единый оператор макулатуры (ул. Пойма)",
            "kind": "industrial",
            "address": "г. Ижевск, ул. Пойма, 33А",
            "fractions": ["paper"],
            "description": "Специализированный пункт приёма картона и бумажных отходов.",
            "scheduleText": "Пн–Пт: 08:00–18:00; Сб: 09:00–15:00",
            "schedule": [
                *[{"dow": d, "opens": ["08:00"], "closes": ["18:00"]} for d in range(5)],
                {"dow": 5, "opens": ["09:00"], "closes": ["15:00"]},
            ],
            "reward": "Выплата за кг",
            "phone": "+7 (912) 028-84-68",
            "source": "ubirator / Nominatim OSM",
            "sourceUrl": None,
        },
        {
            "id": "izhevsk-eom-gertzena",
            "geo_key": "eom_gertzena",
            "title": "Пункт приёма макулатуры на ул. Герцена",
            "kind": "industrial",
            "address": "г. Ижевск, ул. Герцена, 6",
            "fractions": ["paper"],
            "description": "Приём макулатуры, картона и бумажной упаковки в Индустриальном районе.",
            "scheduleText": "Пн–Пт: 08:00–18:00",
            "schedule": [{"dow": d, "opens": ["08:00"], "closes": ["18:00"]} for d in range(5)],
            "reward": "Выплата за кг",
            "phone": "+7 (912) 028-84-68",
            "source": "ubirator / Nominatim OSM",
            "sourceUrl": None,
        },
        {
            "id": "izhevsk-kirovchermet-sportivnaya",
            "geo_key": "kirovchermet_sportivnaya",
            "title": "«Кировчермет» — мкр. Старки",
            "kind": "industrial",
            "address": "г. Ижевск, ул. Спортивная, 121",
            "fractions": ["metal"],
            "description": "Крупный пункт приёма чёрного и цветного металлолома (медь, алюминий, латунь, чугун, сталь, бытовой лом).",
            "scheduleText": "Пн–Пт: 08:00–19:00 (обед 12:00–13:00); Сб–Вс: 09:00–17:00",
            "schedule": [
                *[{"dow": d, "opens": ["08:00", "13:00"], "closes": ["12:00", "19:00"]} for d in range(5)],
                *[{"dow": d, "opens": ["09:00"], "closes": ["17:00"]} for d in [5, 6]],
            ],
            "reward": "Оплата по биржевому прайсу (от 1 кг)",
            "phone": None,
            "source": "kirovchermet.ru / Nominatim OSM",
            "sourceUrl": "https://kirovchermet.ru",
        },
        {
            "id": "izhevsk-kirovchermet-poima",
            "geo_key": "kirovchermet_poima",
            "title": "«Кировчермет» и «Втормет» на Пойме",
            "kind": "industrial",
            "address": "г. Ижевск, ул. Пойма, 73",
            "fractions": ["metal", "batteries"],
            "description": "Приём чёрного лома (3А, 5А, чугун), цветного металла (медь, алюминий, кабель) и отработанных свинцовых аккумуляторов.",
            "scheduleText": "Пн–Пт: 08:00–18:00; Сб: 08:00–16:00",
            "schedule": [
                *[{"dow": d, "opens": ["08:00"], "closes": ["18:00"]} for d in range(5)],
                {"dow": 5, "opens": ["08:00"], "closes": ["16:00"]},
            ],
            "reward": "Оплата по весу",
            "phone": None,
            "source": "kirovchermet.ru / Nominatim OSM",
            "sourceUrl": "https://kirovchermet.ru",
        },
        {
            "id": "izhevsk-kirovchermet-novoazhimova",
            "geo_key": "kirovchermet_novoazhimova",
            "title": "«Кировчермет» на ул. Новоажимова",
            "kind": "industrial",
            "address": "г. Ижевск, ул. Новоажимова, 3",
            "fractions": ["metal"],
            "description": "Площадка приёма чёрного и цветного металлолома в Ленинском районе.",
            "scheduleText": "Пн–Пт: 08:00–18:00; Сб: 09:00–16:00",
            "schedule": [
                *[{"dow": d, "opens": ["08:00"], "closes": ["18:00"]} for d in range(5)],
                {"dow": 5, "opens": ["09:00"], "closes": ["16:00"]},
            ],
            "reward": "Оплата по весу",
            "phone": None,
            "source": "kirovchermet.ru / Nominatim OSM",
            "sourceUrl": "https://kirovchermet.ru",
        },
        {
            "id": "izhevsk-kirovchermet-chaykovskogo",
            "geo_key": "kirovchermet_chaykovskogo",
            "title": "«Кировчермет» — Малиновая Гора",
            "kind": "industrial",
            "address": "г. Ижевск, ул. Чайковского, 69",
            "fractions": ["metal"],
            "description": "Приём бытового и строительного металлолома (алюминий, медь, железо).",
            "scheduleText": "Пн–Пт: 08:00–18:00; Сб: 09:00–16:00",
            "schedule": [
                *[{"dow": d, "opens": ["08:00"], "closes": ["18:00"]} for d in range(5)],
                {"dow": 5, "opens": ["09:00"], "closes": ["16:00"]},
            ],
            "reward": "Оплата по весу",
            "phone": None,
            "source": "kirovchermet.ru / Nominatim OSM",
            "sourceUrl": "https://kirovchermet.ru",
        },
        {
            "id": "izhevsk-stalresurs-votkinskoe",
            "geo_key": "stalresurs_votkinskoe",
            "title": "«Стальресурс» (Воткинское шоссе)",
            "kind": "industrial",
            "address": "г. Ижевск, Воткинское шоссе, 178/1",
            "fractions": ["metal"],
            "description": "Пункт приёма чёрного и цветного металлолома на выезде по Воткинскому шоссе.",
            "scheduleText": "Пн–Пт: 09:00–19:00; Сб: 10:00–15:00",
            "schedule": [
                *[{"dow": d, "opens": ["09:00"], "closes": ["19:00"]} for d in range(5)],
                {"dow": 5, "opens": ["10:00"], "closes": ["15:00"]},
            ],
            "reward": "Оплата по весу",
            "phone": None,
            "source": "metallraw.ru / Nominatim OSM",
            "sourceUrl": None,
        },
        {
            "id": "izhevsk-mrt-azina",
            "geo_key": "mrt_azina",
            "title": "«МРТ» (МеталлРесурсТрейд)",
            "kind": "industrial",
            "address": "г. Ижевск, ул. Азина, 99",
            "fractions": ["metal"],
            "description": "Приём металлолома, кабеля, алюминиевых изделий и цветного лома.",
            "scheduleText": "Пн–Пт: 09:00–18:00; Сб: 10:00–16:00",
            "schedule": [
                *[{"dow": d, "opens": ["09:00"], "closes": ["18:00"]} for d in range(5)],
                {"dow": 5, "opens": ["10:00"], "closes": ["16:00"]},
            ],
            "reward": "Оплата по весу",
            "phone": None,
            "source": "spravker / Nominatim OSM",
            "sourceUrl": None,
        },
        {
            "id": "izhevsk-teleginsky-49",
            "geo_key": "teleginsky_49",
            "title": "Телегинский утилизационный центр",
            "kind": "industrial",
            "address": "г. Ижевск, ул. Телегина, 49/1",
            "fractions": ["electronics", "metal", "hazardous"],
            "description": "Профессиональная утилизация крупной и мелкой бытовой техники, оргтехники, электроники и опасных компонентов.",
            "scheduleText": "Пн–Пт: 09:00–18:00",
            "schedule": [{"dow": d, "opens": ["09:00"], "closes": ["18:00"]} for d in range(5)],
            "reward": "Утилизация / возможен вывоз",
            "phone": None,
            "source": "teleginsky.ru / Nominatim OSM",
            "sourceUrl": "https://teleginsky.ru",
        },
        {
            "id": "izhevsk-electro-votkinskoe-58",
            "geo_key": "electro_votkinskoe_58",
            "title": "Пункт приёма электроники и оргтехники",
            "kind": "industrial",
            "address": "г. Ижевск, Воткинское шоссе, 58",
            "fractions": ["electronics"],
            "description": "Приём отслужившей компьютерной техники, плат, мониторов, принтеров и бытовой электроники на переработку.",
            "scheduleText": "Пн–Пт: 09:00–18:00",
            "schedule": [{"dow": d, "opens": ["09:00"], "closes": ["18:00"]} for d in range(5)],
            "reward": "Уточняйте при сдаче",
            "phone": None,
            "source": "Справочник Ижевска / Nominatim OSM",
            "sourceUrl": None,
        },
        {
            "id": "izhevsk-udmurtvtor-196",
            "geo_key": "udmurtvtor_votkinskoe_196",
            "title": "«УдмуртВторПродукт» (стекло и приём шин)",
            "kind": "industrial",
            "address": "г. Ижевск, Воткинское шоссе, 196/17",
            "fractions": ["glass", "tires"],
            "description": "Приём стеклянных банок, бутылок, оконного стекла (без рам и зеркал), а также площадка городских акций по приёму автомобильных шин (чистых, без дисков).",
            "scheduleText": "Пн–Пт: 09:00–17:00 (акции по шинам — по графику города)",
            "schedule": [{"dow": d, "opens": ["09:00"], "closes": ["17:00"]} for d in range(5)],
            "reward": "Приём стекла / сезонный бесплатный приём шин",
            "phone": None,
            "source": "Администрация Ижевска / Nominatim OSM",
            "sourceUrl": None,
        },
        {
            "id": "izhevsk-sah-bummashevskaya",
            "geo_key": "sah_bummashevskaya_5",
            "title": "Регоператор Удмуртии «САХ» (Экотакси и акции по шинам)",
            "kind": "industrial",
            "address": "г. Ижевск, ул. Буммашевская, 5",
            "fractions": ["tires", "hazardous", "paper", "plastic"],
            "description": "Центральный офис Регионального оператора по обращению с ТКО. Приём заявок на вывоз вторсырья («Экотакси» по телефону +7 (912) 749-73-42) и площадка сезонных городских акций по бесплатному сбору изношенных шин.",
            "scheduleText": "Пн–Чт: 08:30–17:30; Пт: 08:30–16:30 (обед 12:00–12:48)",
            "schedule": [
                *[{"dow": d, "opens": ["08:30", "12:48"], "closes": ["12:00", "17:30"]} for d in range(4)],
                {"dow": 4, "opens": ["08:30", "12:48"], "closes": ["12:00", "16:30"]},
            ],
            "reward": "Экотакси и городские акции",
            "phone": "+7 (3412) 57-04-54",
            "source": "регоператорудмуртии.рф / Nominatim OSM",
            "sourceUrl": "https://регоператорудмуртии.рф",
        },
    ]

    for item in extra_defs:
        geo = geo_existing.get(item["geo_key"])
        if not geo:
            continue
        district = normalize_district(geo.get("display", ""))
        points.append({
            "id": item["id"],
            "title": item["title"],
            "kind": item["kind"],
            "address": item["address"],
            "district": district,
            "lat": round(float(geo["lat"]), 6),
            "lon": round(float(geo["lon"]), 6),
            "fractions": item["fractions"],
            "description": item["description"],
            "scheduleText": item["scheduleText"],
            "schedule": item["schedule"],
            "reward": item["reward"],
            "restricted": False,
            "source": item["source"],
            "sourceUrl": item["sourceUrl"],
            "phone": item["phone"],
            "likes": 0,
        })

    return points


def main() -> None:
    points = build_points()
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "city": "Ижевск",
        "region": "Удмуртская Республика",
        "updatedAt": datetime.now(timezone(timedelta(hours=4))).strftime("%Y-%m-%d %H:%M MSK+1 (UTC+4)"),
        "totalCount": len(points),
        "points": points,
    }
    OUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Generated {len(points)} Izhevsk recycling points -> {OUT_PATH}")


if __name__ == "__main__":
    main()
