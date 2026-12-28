// 자동 생성 - 고치지 마라. scripts/generate-from-source.mjs 가 data/source/cves.json 에서 만든다.
// 갈래는 항목의 CWE 에서 도출한다(매핑 근거는 생성기 주석). 원본 CWE 도 함께 남겨 근거를 잃지 않는다.

export type DisclosureCategory =
  | 'Memory corruption'
  | 'Out-of-bounds read'
  | 'Injection / command execution'
  | 'Authentication / access control'
  | 'Logic / denial of service'
  | 'Unclassified'

export interface CveDisclosure {
  id: string
  summary: string
  category: DisclosureCategory
  cwe: string
  /** 공개일(YYYY-MM-DD). 모르면 연도만. */
  date: string
  url?: string
  impact?: string
  /** 단독 성과가 아닌 항목의 귀속. 목록 어디에 나오든 함께 보여야 한다. */
  attribution?: string
}

export interface PublicFinding {
  project: string
  date: string
  title: string
  description: string
  url: string
  links?: { label: string; url: string }[]
}

export interface DisclosureGroup {
  project: string
  period: string
  description: string
  attribution?: string
  cves: CveDisclosure[]
  evidence?: { label: string; url: string }[]
}

export const disclosureGroups: DisclosureGroup[] = [
  {
    "project": "Database",
    "period": "2026",
    "description": "1 disclosures in the Database group.",
    "attribution": "Found by Daesik Bae (pinebudweiser), jointly credited",
    "cves": [
      {
        "id": "CVE-2026-107821",
        "summary": "MariaDB .frm parsing OOB read leads to vtable hijacking RCE",
        "category": "Logic / denial of service",
        "cwe": "CWE-1285",
        "date": "2026-10-09",
        "url": "/blog/mariadb-frm-oob-read-vtable-hijack-rce/",
        "impact": "CVSS 8 (high)",
        "attribution": "Found by Daesik Bae (pinebudweiser), jointly credited"
      }
    ],
    "evidence": []
  },
  {
    "project": "LLM",
    "period": "2026",
    "description": "3 disclosures in the LLM group.",
    "cves": [
      {
        "id": "CVE-2026-52130",
        "summary": "llama.cpp json-schema-to-grammar uncontrolled recursion",
        "category": "Logic / denial of service",
        "cwe": "CWE-674",
        "date": "2026-09-01",
        "url": "/blog/cve-2026-52130/",
        "impact": "CVSS 7.5 (high)"
      },
      {
        "id": "CVE-2026-52131",
        "summary": "llama.cpp gguf_reader::read reachable assertion",
        "category": "Logic / denial of service",
        "cwe": "CWE-617",
        "date": "2026-09-01",
        "url": "/blog/cve-2026-52131/",
        "impact": "CVSS 7.5 (high)"
      },
      {
        "id": "CVE-2026-52132",
        "summary": "llama.cpp /rerank negative top_n denial of service",
        "category": "Logic / denial of service",
        "cwe": "CWE-190",
        "date": "2026-09-01",
        "url": "/blog/cve-2026-52132/",
        "impact": "CVSS 7.5 (high)"
      }
    ],
    "evidence": []
  },
  {
    "project": "Web",
    "period": "2026",
    "description": "4 disclosures in the Web group.",
    "cves": [
      {
        "id": "FVE-2026-8617-75112",
        "summary": "Masked web disclosure from Findthegap bug bounty platform",
        "category": "Authentication / access control",
        "cwe": "CWE-306 / CWE-200 / CWE-284",
        "date": "2026-08-10",
        "url": "/blog/fve-2026-8617-75112/",
        "impact": "CVSS 7.5 (high)"
      },
      {
        "id": "FVE-2026-8617-74526",
        "summary": "Masked web disclosure from Findthegap bug bounty platform",
        "category": "Authentication / access control",
        "cwe": "CWE-639 / CWE-306",
        "date": "2026-06-11",
        "url": "/blog/fve-2026-8617-74526/",
        "impact": "CVSS 7.5 (high)"
      },
      {
        "id": "FVE-2026-8617-74507",
        "summary": "Masked web disclosure from Findthegap bug bounty platform",
        "category": "Authentication / access control",
        "cwe": "CWE-620 / CWE-306",
        "date": "2026-06-07",
        "url": "/blog/fve-2026-8617-74507/",
        "impact": "CVSS 9.8 (critical)"
      },
      {
        "id": "FVE-2026-8617-74513",
        "summary": "Masked web disclosure from Findthegap bug bounty platform",
        "category": "Unclassified",
        "cwe": "CWE-unknown",
        "date": "2026-06-07",
        "url": "/blog/fve-2026-8617-74513/",
        "impact": "CVSS 7.5 (high)"
      }
    ],
    "evidence": []
  },
  {
    "project": "IoT",
    "period": "2024-2025",
    "description": "6 disclosures in the IoT group.",
    "attribution": "CoreSecurity OT Research Team",
    "cves": [
      {
        "id": "CVE-2025-55423",
        "summary": "ipTIME upnp_relay() command injection (163 router models)",
        "category": "Injection / command execution",
        "cwe": "CWE-94",
        "date": "2026-01-20",
        "url": "https://github.com/Phantomn/CVE/tree/HEAD/CVE-2025-55423",
        "impact": "CVSS 9.8 (critical)",
        "attribution": "CoreSecurity OT Research Team"
      },
      {
        "id": "CVE-2024-33788",
        "summary": "Linksys E5600 command injection",
        "category": "Injection / command execution",
        "cwe": "CWE-77",
        "date": "2024-05-06",
        "url": "/blog/e5600-wps-command-injection/",
        "impact": "CVSS 8 (high)",
        "attribution": "CoreSecurity OT Research Team"
      },
      {
        "id": "CVE-2024-33789",
        "summary": "Linksys E5600 command injection",
        "category": "Injection / command execution",
        "cwe": "CWE-77",
        "date": "2024-05-03",
        "url": "/blog/e5600-wps-command-injection/",
        "impact": "CVSS 9.8 (critical)",
        "attribution": "CoreSecurity OT Research Team"
      },
      {
        "id": "CVE-2024-33791",
        "summary": "netis-systems MEX605 cross-site scripting",
        "category": "Injection / command execution",
        "cwe": "CWE-79",
        "date": "2024-05-03",
        "url": "/blog/netis-mex605-vulnerability-research/",
        "impact": "CVSS 4.6 (medium)",
        "attribution": "CoreSecurity OT Research Team"
      },
      {
        "id": "CVE-2024-33792",
        "summary": "netis-systems MEX605 OS command execution",
        "category": "Injection / command execution",
        "cwe": "CWE-78",
        "date": "2024-05-03",
        "url": "/blog/netis-mex605-vulnerability-research/",
        "impact": "CVSS 9.8 (critical)",
        "attribution": "CoreSecurity OT Research Team"
      },
      {
        "id": "CVE-2024-33793",
        "summary": "netis-systems MEX605 OS command execution",
        "category": "Injection / command execution",
        "cwe": "CWE-78",
        "date": "2024-05-03",
        "url": "/blog/netis-mex605-vulnerability-research/",
        "impact": "CVSS 5.3 (medium)",
        "attribution": "CoreSecurity OT Research Team"
      }
    ],
    "evidence": [
      {
        "label": "Proof of concept",
        "url": "https://github.com/Phantomn/CVE/tree/HEAD/CVE-2025-55423"
      }
    ]
  },
  {
    "project": "Kernel",
    "period": "2019",
    "description": "16 disclosures in the Kernel group.",
    "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)",
    "cves": [
      {
        "id": "CVE-2019-19927",
        "summary": "Linux kernel ttm slab out-of-bounds read",
        "category": "Out-of-bounds read",
        "cwe": "CWE-125",
        "date": "2019-12-31",
        "url": "/blog/cve-2019-19927/",
        "impact": "CVSS 6 (medium)",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)"
      },
      {
        "id": "CVE-2019-19813",
        "summary": "Linux kernel btrfs use-after-free",
        "category": "Memory corruption",
        "cwe": "CWE-416",
        "date": "2019-12-17",
        "url": "/blog/cve-2019-19813/",
        "impact": "CVSS 5.5 (medium)",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)"
      },
      {
        "id": "CVE-2019-19814",
        "summary": "Linux kernel f2fs slab out-of-bounds write",
        "category": "Memory corruption",
        "cwe": "CWE-787",
        "date": "2019-12-17",
        "url": "/blog/cve-2019-19814/",
        "impact": "CVSS 7.8 (high)",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)"
      },
      {
        "id": "CVE-2019-19815",
        "summary": "Linux kernel f2fs NULL pointer dereference",
        "category": "Logic / denial of service",
        "cwe": "CWE-476",
        "date": "2019-12-17",
        "url": "/blog/cve-2019-19815/",
        "impact": "CVSS 5.5 (medium)",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)"
      },
      {
        "id": "CVE-2019-19816",
        "summary": "Linux kernel btrfs slab out-of-bounds write",
        "category": "Memory corruption",
        "cwe": "CWE-787",
        "date": "2019-12-17",
        "url": "/blog/cve-2019-19816/",
        "impact": "CVSS 7.8 (high)",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)"
      },
      {
        "id": "CVE-2019-19447",
        "summary": "Linux kernel ext4 use-after-free",
        "category": "Memory corruption",
        "cwe": "CWE-416",
        "date": "2019-12-08",
        "url": "/blog/cve-2019-19447/",
        "impact": "CVSS 7.8 (high)",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)"
      },
      {
        "id": "CVE-2019-19448",
        "summary": "Linux kernel btrfs use-after-free",
        "category": "Memory corruption",
        "cwe": "CWE-416",
        "date": "2019-12-08",
        "url": "/blog/cve-2019-19448/",
        "impact": "CVSS 7.8 (high)",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)"
      },
      {
        "id": "CVE-2019-19449",
        "summary": "Linux kernel f2fs slab out-of-bounds read",
        "category": "Out-of-bounds read",
        "cwe": "CWE-125",
        "date": "2019-12-08",
        "url": "/blog/cve-2019-19449/",
        "impact": "CVSS 7.8 (high)",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)"
      },
      {
        "id": "CVE-2019-19377",
        "summary": "Linux kernel btrfs use-after-free",
        "category": "Memory corruption",
        "cwe": "CWE-416",
        "date": "2019-11-29",
        "url": "/blog/cve-2019-19377/",
        "impact": "CVSS 7.8 (high)",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)"
      },
      {
        "id": "CVE-2019-19378",
        "summary": "Linux kernel btrfs slab out-of-bounds write",
        "category": "Memory corruption",
        "cwe": "CWE-787",
        "date": "2019-11-29",
        "url": "/blog/cve-2019-19378/",
        "impact": "CVSS 7.8 (high)",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)"
      },
      {
        "id": "CVE-2019-19318",
        "summary": "Linux kernel btrfs use-after-free",
        "category": "Memory corruption",
        "cwe": "CWE-416",
        "date": "2019-11-28",
        "url": "/blog/cve-2019-19318/",
        "impact": "CVSS 4.4 (medium)",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)"
      },
      {
        "id": "CVE-2019-19319",
        "summary": "Linux kernel ext4 slab out-of-bounds write",
        "category": "Memory corruption",
        "cwe": "CWE-416",
        "date": "2019-11-27",
        "url": "/blog/cve-2019-19319/",
        "impact": "CVSS 6.5 (medium)",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)"
      },
      {
        "id": "CVE-2019-19036",
        "summary": "Linux kernel btrfs root node NULL pointer dereference",
        "category": "Logic / denial of service",
        "cwe": "CWE-476",
        "date": "2019-11-21",
        "url": "/blog/cve-2019-19036/",
        "impact": "CVSS 5.5 (medium)",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)"
      },
      {
        "id": "CVE-2019-19037",
        "summary": "Linux kernel ext4 NULL pointer dereference",
        "category": "Logic / denial of service",
        "cwe": "CWE-476",
        "date": "2019-11-21",
        "url": "/blog/cve-2019-19037/",
        "impact": "CVSS 5.5 (medium)",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)"
      },
      {
        "id": "CVE-2019-19039",
        "summary": "Linux kernel btrfs information disclosure",
        "category": "Authentication / access control",
        "cwe": "CWE-532",
        "date": "2019-11-21",
        "url": "/blog/cve-2019-19039/",
        "impact": "CVSS 5.5 (medium)",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)"
      },
      {
        "id": "CVE-2019-18885",
        "summary": "Linux kernel btrfs NULL pointer dereference",
        "category": "Logic / denial of service",
        "cwe": "CWE-476",
        "date": "2019-11-14",
        "url": "/blog/cve-2019-18885/",
        "impact": "CVSS 5.5 (medium)",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)"
      }
    ],
    "evidence": []
  }
]

// 번호 없이 공개한 추가 발견. 우리 FVE 는 원장(disclosureGroups)에 들어가 있어 여기는 비어 있다.
export const additionalPublicFindings: PublicFinding[] = []

export const allCveDisclosures = disclosureGroups.flatMap((group) => group.cves)

/** 최신순 전체 목록. 원장과 같은 항목이고 묶음만 풀었다. */
export const recentDisclosures = [...allCveDisclosures].sort((a, b) => b.date.localeCompare(a.date))

// 그룹 기간에서 뽑아 히어로 라벨이 원장과 어긋날 수 없게 한다.
const disclosureYears = disclosureGroups.flatMap((group) =>
  (group.period.match(/\d{4}/g) ?? []).map(Number),
)
const oldestYear = Math.min(...disclosureYears)
const newestYear = Math.max(...disclosureYears)
export const disclosureYearRange =
  oldestYear === newestYear ? String(oldestYear) : `${oldestYear}-${String(newestYear).slice(-2)}`

const countBy = (category: DisclosureCategory) =>
  allCveDisclosures.filter((item) => item.category === category).length

export const disclosureSummary = {
  cves: 26,
  fves: 4,
  pending: 0,
  projects: 5,
  memoryCorruption: countBy('Memory corruption'),
  outOfBoundsReads: countBy('Out-of-bounds read'),
  injectionOrRce: countBy('Injection / command execution'),
  authOrAccessControl: countBy('Authentication / access control'),
  logicOrDos: countBy('Logic / denial of service'),
  unclassified: countBy('Unclassified'),
  additionalPublicFindings: additionalPublicFindings.length,
}

// CVE 번호가 있는 항목만 cve.org 에 있다. FVE·번호 대기 항목은 item.url 을 쓴다.
export const cveRecordUrl = (id: string) => `https://www.cve.org/CVERecord?id=${id}`
