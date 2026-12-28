// 자동 생성 - 고치지 마라. scripts/generate-from-source.mjs 가 data/source/cves.json 에서 만든다.
// 갈래는 항목의 CWE 에서 도출한다(매핑 근거는 생성기 주석). 원본 CWE 도 함께 남겨 근거를 잃지 않는다.

export type DisclosureCategory =
  | 'memoryCorruption'
  | 'outOfBoundsReads'
  | 'injectionOrRce'
  | 'authOrAccessControl'
  | 'logicOrDos'
  | 'unclassified'

export interface CveDisclosure {
  id: string
  summary: string
  category: DisclosureCategory
  cwe: string
  /** 공개일(YYYY-MM-DD). 모르면 연도만. */
  date: string
  url?: string
  cvss?: number
  severity?: 'low' | 'medium' | 'high' | 'critical'
  /** 단독 성과가 아닌 항목의 귀속. 목록 어디에 나오든 함께 보여야 한다. */
  attribution?: string
  ko: { summary: string; attribution?: string }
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
  ko: { project: string; attribution?: string }
  cves: CveDisclosure[]
  /** 묶음 전체의 개념 증명(PoC) 저장소. */
  proofOfConcept?: string
}

export const disclosureGroups: DisclosureGroup[] = [
  {
    "project": "Database",
    "period": "2026",
    "description": "1 disclosures in the Database group.",
    "attribution": "Found by Daesik Bae (pinebudweiser), jointly credited",
    "ko": {
      "project": "데이터베이스",
      "attribution": "Daesik Bae (pinebudweiser) 발견, 공동 크레딧"
    },
    "cves": [
      {
        "id": "CVE-2026-107821",
        "summary": "MariaDB .frm parsing OOB read leads to vtable hijacking RCE",
        "category": "logicOrDos",
        "cwe": "CWE-1285",
        "date": "2026-10-09",
        "url": "/blog/mariadb-frm-oob-read-vtable-hijack-rce/",
        "cvss": 8,
        "severity": "high",
        "attribution": "Found by Daesik Bae (pinebudweiser), jointly credited",
        "ko": {
          "summary": "MariaDB .frm 파싱 중 OOB 읽기에서 vtable 하이재킹 RCE로 이어지는 취약점",
          "attribution": "Daesik Bae (pinebudweiser) 발견, 공동 크레딧"
        }
      }
    ]
  },
  {
    "project": "LLM",
    "period": "2026",
    "description": "3 disclosures in the LLM group.",
    "ko": {
      "project": "LLM"
    },
    "cves": [
      {
        "id": "CVE-2026-52130",
        "summary": "llama.cpp json-schema-to-grammar uncontrolled recursion",
        "category": "logicOrDos",
        "cwe": "CWE-674",
        "date": "2026-09-01",
        "url": "/blog/cve-2026-52130/",
        "cvss": 7.5,
        "severity": "high",
        "ko": {
          "summary": "llama.cpp json-schema-to-grammar 무제어 재귀"
        }
      },
      {
        "id": "CVE-2026-52131",
        "summary": "llama.cpp gguf_reader::read reachable assertion",
        "category": "logicOrDos",
        "cwe": "CWE-617",
        "date": "2026-09-01",
        "url": "/blog/cve-2026-52131/",
        "cvss": 7.5,
        "severity": "high",
        "ko": {
          "summary": "llama.cpp gguf_reader::read 도달 가능한 어서션"
        }
      },
      {
        "id": "CVE-2026-52132",
        "summary": "llama.cpp /rerank negative top_n denial of service",
        "category": "logicOrDos",
        "cwe": "CWE-190",
        "date": "2026-09-01",
        "url": "/blog/cve-2026-52132/",
        "cvss": 7.5,
        "severity": "high",
        "ko": {
          "summary": "llama.cpp /rerank 음수 top_n 서비스 거부"
        }
      }
    ]
  },
  {
    "project": "Web",
    "period": "2026",
    "description": "4 disclosures in the Web group.",
    "ko": {
      "project": "웹"
    },
    "cves": [
      {
        "id": "FVE-2026-8617-75112",
        "summary": "Masked web disclosure from Findthegap bug bounty platform",
        "category": "authOrAccessControl",
        "cwe": "CWE-306 / CWE-200 / CWE-284",
        "date": "2026-08-10",
        "url": "/blog/fve-2026-8617-75112/",
        "cvss": 7.5,
        "severity": "high",
        "ko": {
          "summary": "Findthegap 버그바운티 웹 취약점 (상세 비공개)"
        }
      },
      {
        "id": "FVE-2026-8617-74526",
        "summary": "Masked web disclosure from Findthegap bug bounty platform",
        "category": "authOrAccessControl",
        "cwe": "CWE-639 / CWE-306",
        "date": "2026-06-11",
        "url": "/blog/fve-2026-8617-74526/",
        "cvss": 7.5,
        "severity": "high",
        "ko": {
          "summary": "Findthegap 버그바운티 웹 취약점 (상세 비공개)"
        }
      },
      {
        "id": "FVE-2026-8617-74507",
        "summary": "Masked web disclosure from Findthegap bug bounty platform",
        "category": "authOrAccessControl",
        "cwe": "CWE-620 / CWE-306",
        "date": "2026-06-07",
        "url": "/blog/fve-2026-8617-74507/",
        "cvss": 9.8,
        "severity": "critical",
        "ko": {
          "summary": "Findthegap 버그바운티 웹 취약점 (상세 비공개)"
        }
      },
      {
        "id": "FVE-2026-8617-74513",
        "summary": "Masked web disclosure from Findthegap bug bounty platform",
        "category": "unclassified",
        "cwe": "CWE-unknown",
        "date": "2026-06-07",
        "url": "/blog/fve-2026-8617-74513/",
        "cvss": 7.5,
        "severity": "high",
        "ko": {
          "summary": "Findthegap 버그바운티 웹 취약점 (상세 비공개)"
        }
      }
    ]
  },
  {
    "project": "IoT",
    "period": "2024-2025",
    "description": "6 disclosures in the IoT group.",
    "attribution": "CoreSecurity OT Research Team",
    "ko": {
      "project": "IoT",
      "attribution": "CoreSecurity OT 연구팀"
    },
    "cves": [
      {
        "id": "CVE-2025-55423",
        "summary": "ipTIME upnp_relay() command injection (163 router models)",
        "category": "injectionOrRce",
        "cwe": "CWE-94",
        "date": "2026-01-20",
        "url": "https://github.com/Phantomn/CVE/tree/HEAD/CVE-2025-55423",
        "cvss": 9.8,
        "severity": "critical",
        "attribution": "CoreSecurity OT Research Team",
        "ko": {
          "summary": "ipTIME upnp_relay() 명령 주입 (공유기 163개 모델)",
          "attribution": "CoreSecurity OT 연구팀"
        }
      },
      {
        "id": "CVE-2024-33788",
        "summary": "Linksys E5600 command injection",
        "category": "injectionOrRce",
        "cwe": "CWE-77",
        "date": "2024-05-06",
        "url": "/blog/e5600-wps-command-injection/",
        "cvss": 8,
        "severity": "high",
        "attribution": "CoreSecurity OT Research Team",
        "ko": {
          "summary": "Linksys E5600 명령 주입",
          "attribution": "CoreSecurity OT 연구팀"
        }
      },
      {
        "id": "CVE-2024-33789",
        "summary": "Linksys E5600 command injection",
        "category": "injectionOrRce",
        "cwe": "CWE-77",
        "date": "2024-05-03",
        "url": "/blog/e5600-wps-command-injection/",
        "cvss": 9.8,
        "severity": "critical",
        "attribution": "CoreSecurity OT Research Team",
        "ko": {
          "summary": "Linksys E5600 명령 주입",
          "attribution": "CoreSecurity OT 연구팀"
        }
      },
      {
        "id": "CVE-2024-33791",
        "summary": "netis-systems MEX605 cross-site scripting",
        "category": "injectionOrRce",
        "cwe": "CWE-79",
        "date": "2024-05-03",
        "url": "/blog/netis-mex605-vulnerability-research/",
        "cvss": 4.6,
        "severity": "medium",
        "attribution": "CoreSecurity OT Research Team",
        "ko": {
          "summary": "netis-systems MEX605 크로스 사이트 스크립팅(XSS)",
          "attribution": "CoreSecurity OT 연구팀"
        }
      },
      {
        "id": "CVE-2024-33792",
        "summary": "netis-systems MEX605 OS command execution",
        "category": "injectionOrRce",
        "cwe": "CWE-78",
        "date": "2024-05-03",
        "url": "/blog/netis-mex605-vulnerability-research/",
        "cvss": 9.8,
        "severity": "critical",
        "attribution": "CoreSecurity OT Research Team",
        "ko": {
          "summary": "netis-systems MEX605 OS 명령 실행",
          "attribution": "CoreSecurity OT 연구팀"
        }
      },
      {
        "id": "CVE-2024-33793",
        "summary": "netis-systems MEX605 OS command execution",
        "category": "injectionOrRce",
        "cwe": "CWE-78",
        "date": "2024-05-03",
        "url": "/blog/netis-mex605-vulnerability-research/",
        "cvss": 5.3,
        "severity": "medium",
        "attribution": "CoreSecurity OT Research Team",
        "ko": {
          "summary": "netis-systems MEX605 OS 명령 실행",
          "attribution": "CoreSecurity OT 연구팀"
        }
      }
    ],
    "proofOfConcept": "https://github.com/Phantomn/CVE/tree/HEAD/CVE-2025-55423"
  },
  {
    "project": "Kernel",
    "period": "2019",
    "description": "16 disclosures in the Kernel group.",
    "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)",
    "ko": {
      "project": "커널",
      "attribution": "BoB 8기 bobfuzzer 팀 프로젝트 (5인 팀, JANUS 퍼저 이식)"
    },
    "cves": [
      {
        "id": "CVE-2019-19927",
        "summary": "Linux kernel ttm slab out-of-bounds read",
        "category": "outOfBoundsReads",
        "cwe": "CWE-125",
        "date": "2019-12-31",
        "url": "/blog/cve-2019-19927/",
        "cvss": 6,
        "severity": "medium",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)",
        "ko": {
          "summary": "Linux 커널 ttm slab 범위 밖 읽기",
          "attribution": "BoB 8기 bobfuzzer 팀 프로젝트 (5인 팀, JANUS 퍼저 이식)"
        }
      },
      {
        "id": "CVE-2019-19813",
        "summary": "Linux kernel btrfs use-after-free",
        "category": "memoryCorruption",
        "cwe": "CWE-416",
        "date": "2019-12-17",
        "url": "/blog/cve-2019-19813/",
        "cvss": 5.5,
        "severity": "medium",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)",
        "ko": {
          "summary": "Linux 커널 btrfs use-after-free",
          "attribution": "BoB 8기 bobfuzzer 팀 프로젝트 (5인 팀, JANUS 퍼저 이식)"
        }
      },
      {
        "id": "CVE-2019-19814",
        "summary": "Linux kernel f2fs slab out-of-bounds write",
        "category": "memoryCorruption",
        "cwe": "CWE-787",
        "date": "2019-12-17",
        "url": "/blog/cve-2019-19814/",
        "cvss": 7.8,
        "severity": "high",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)",
        "ko": {
          "summary": "Linux 커널 f2fs slab 범위 밖 쓰기",
          "attribution": "BoB 8기 bobfuzzer 팀 프로젝트 (5인 팀, JANUS 퍼저 이식)"
        }
      },
      {
        "id": "CVE-2019-19815",
        "summary": "Linux kernel f2fs NULL pointer dereference",
        "category": "logicOrDos",
        "cwe": "CWE-476",
        "date": "2019-12-17",
        "url": "/blog/cve-2019-19815/",
        "cvss": 5.5,
        "severity": "medium",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)",
        "ko": {
          "summary": "Linux 커널 f2fs NULL 포인터 역참조",
          "attribution": "BoB 8기 bobfuzzer 팀 프로젝트 (5인 팀, JANUS 퍼저 이식)"
        }
      },
      {
        "id": "CVE-2019-19816",
        "summary": "Linux kernel btrfs slab out-of-bounds write",
        "category": "memoryCorruption",
        "cwe": "CWE-787",
        "date": "2019-12-17",
        "url": "/blog/cve-2019-19816/",
        "cvss": 7.8,
        "severity": "high",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)",
        "ko": {
          "summary": "Linux 커널 btrfs slab 범위 밖 쓰기",
          "attribution": "BoB 8기 bobfuzzer 팀 프로젝트 (5인 팀, JANUS 퍼저 이식)"
        }
      },
      {
        "id": "CVE-2019-19447",
        "summary": "Linux kernel ext4 use-after-free",
        "category": "memoryCorruption",
        "cwe": "CWE-416",
        "date": "2019-12-08",
        "url": "/blog/cve-2019-19447/",
        "cvss": 7.8,
        "severity": "high",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)",
        "ko": {
          "summary": "Linux 커널 ext4 use-after-free",
          "attribution": "BoB 8기 bobfuzzer 팀 프로젝트 (5인 팀, JANUS 퍼저 이식)"
        }
      },
      {
        "id": "CVE-2019-19448",
        "summary": "Linux kernel btrfs use-after-free",
        "category": "memoryCorruption",
        "cwe": "CWE-416",
        "date": "2019-12-08",
        "url": "/blog/cve-2019-19448/",
        "cvss": 7.8,
        "severity": "high",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)",
        "ko": {
          "summary": "Linux 커널 btrfs use-after-free",
          "attribution": "BoB 8기 bobfuzzer 팀 프로젝트 (5인 팀, JANUS 퍼저 이식)"
        }
      },
      {
        "id": "CVE-2019-19449",
        "summary": "Linux kernel f2fs slab out-of-bounds read",
        "category": "outOfBoundsReads",
        "cwe": "CWE-125",
        "date": "2019-12-08",
        "url": "/blog/cve-2019-19449/",
        "cvss": 7.8,
        "severity": "high",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)",
        "ko": {
          "summary": "Linux 커널 f2fs slab 범위 밖 읽기",
          "attribution": "BoB 8기 bobfuzzer 팀 프로젝트 (5인 팀, JANUS 퍼저 이식)"
        }
      },
      {
        "id": "CVE-2019-19377",
        "summary": "Linux kernel btrfs use-after-free",
        "category": "memoryCorruption",
        "cwe": "CWE-416",
        "date": "2019-11-29",
        "url": "/blog/cve-2019-19377/",
        "cvss": 7.8,
        "severity": "high",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)",
        "ko": {
          "summary": "Linux 커널 btrfs use-after-free",
          "attribution": "BoB 8기 bobfuzzer 팀 프로젝트 (5인 팀, JANUS 퍼저 이식)"
        }
      },
      {
        "id": "CVE-2019-19378",
        "summary": "Linux kernel btrfs slab out-of-bounds write",
        "category": "memoryCorruption",
        "cwe": "CWE-787",
        "date": "2019-11-29",
        "url": "/blog/cve-2019-19378/",
        "cvss": 7.8,
        "severity": "high",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)",
        "ko": {
          "summary": "Linux 커널 btrfs slab 범위 밖 쓰기",
          "attribution": "BoB 8기 bobfuzzer 팀 프로젝트 (5인 팀, JANUS 퍼저 이식)"
        }
      },
      {
        "id": "CVE-2019-19318",
        "summary": "Linux kernel btrfs use-after-free",
        "category": "memoryCorruption",
        "cwe": "CWE-416",
        "date": "2019-11-28",
        "url": "/blog/cve-2019-19318/",
        "cvss": 4.4,
        "severity": "medium",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)",
        "ko": {
          "summary": "Linux 커널 btrfs use-after-free",
          "attribution": "BoB 8기 bobfuzzer 팀 프로젝트 (5인 팀, JANUS 퍼저 이식)"
        }
      },
      {
        "id": "CVE-2019-19319",
        "summary": "Linux kernel ext4 slab out-of-bounds write",
        "category": "memoryCorruption",
        "cwe": "CWE-416",
        "date": "2019-11-27",
        "url": "/blog/cve-2019-19319/",
        "cvss": 6.5,
        "severity": "medium",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)",
        "ko": {
          "summary": "Linux 커널 ext4 slab 범위 밖 쓰기",
          "attribution": "BoB 8기 bobfuzzer 팀 프로젝트 (5인 팀, JANUS 퍼저 이식)"
        }
      },
      {
        "id": "CVE-2019-19036",
        "summary": "Linux kernel btrfs root node NULL pointer dereference",
        "category": "logicOrDos",
        "cwe": "CWE-476",
        "date": "2019-11-21",
        "url": "/blog/cve-2019-19036/",
        "cvss": 5.5,
        "severity": "medium",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)",
        "ko": {
          "summary": "Linux 커널 btrfs 루트 노드 NULL 포인터 역참조",
          "attribution": "BoB 8기 bobfuzzer 팀 프로젝트 (5인 팀, JANUS 퍼저 이식)"
        }
      },
      {
        "id": "CVE-2019-19037",
        "summary": "Linux kernel ext4 NULL pointer dereference",
        "category": "logicOrDos",
        "cwe": "CWE-476",
        "date": "2019-11-21",
        "url": "/blog/cve-2019-19037/",
        "cvss": 5.5,
        "severity": "medium",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)",
        "ko": {
          "summary": "Linux 커널 ext4 NULL 포인터 역참조",
          "attribution": "BoB 8기 bobfuzzer 팀 프로젝트 (5인 팀, JANUS 퍼저 이식)"
        }
      },
      {
        "id": "CVE-2019-19039",
        "summary": "Linux kernel btrfs information disclosure",
        "category": "authOrAccessControl",
        "cwe": "CWE-532",
        "date": "2019-11-21",
        "url": "/blog/cve-2019-19039/",
        "cvss": 5.5,
        "severity": "medium",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)",
        "ko": {
          "summary": "Linux 커널 btrfs 정보 노출",
          "attribution": "BoB 8기 bobfuzzer 팀 프로젝트 (5인 팀, JANUS 퍼저 이식)"
        }
      },
      {
        "id": "CVE-2019-18885",
        "summary": "Linux kernel btrfs NULL pointer dereference",
        "category": "logicOrDos",
        "cwe": "CWE-476",
        "date": "2019-11-14",
        "url": "/blog/cve-2019-18885/",
        "cvss": 5.5,
        "severity": "medium",
        "attribution": "BoB 8th bobfuzzer team project (5-person team, ported JANUS fuzzer)",
        "ko": {
          "summary": "Linux 커널 btrfs NULL 포인터 역참조",
          "attribution": "BoB 8기 bobfuzzer 팀 프로젝트 (5인 팀, JANUS 퍼저 이식)"
        }
      }
    ]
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
  memoryCorruption: countBy('memoryCorruption'),
  outOfBoundsReads: countBy('outOfBoundsReads'),
  injectionOrRce: countBy('injectionOrRce'),
  authOrAccessControl: countBy('authOrAccessControl'),
  logicOrDos: countBy('logicOrDos'),
  unclassified: countBy('unclassified'),
  additionalPublicFindings: additionalPublicFindings.length,
}

// CVE 번호가 있는 항목만 cve.org 에 있다. FVE·번호 대기 항목은 item.url 을 쓴다.
export const cveRecordUrl = (id: string) => `https://www.cve.org/CVERecord?id=${id}`
