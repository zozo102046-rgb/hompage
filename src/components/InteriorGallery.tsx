import { useEffect, useState } from 'react';
import { Home, RotateCcw, X } from 'lucide-react';

export type InteriorStyle = '전체' | '모던 미니멀' | '내추럴 우드' | '따뜻한 프렌치';
export type AgeGroup = '전체' | '20·30대' | '40·50대' | '60대 이상';

interface InteriorItem {
  id: string;
  title: string;
  style: Exclude<InteriorStyle, '전체'>;
  ageGroup: Exclude<AgeGroup, '전체'>;
  image: string;
  summary: string;
  furnitureTip: string;
  spaceSize: string;
}

const STYLE_FILTERS: InteriorStyle[] = ['전체', '모던 미니멀', '내추럴 우드', '따뜻한 프렌치'];
const AGE_FILTERS: AgeGroup[] = ['전체', '20·30대', '40·50대', '60대 이상'];

const GALLERY_ITEMS: InteriorItem[] = [
  {
    id: 'modern-young',
    title: '여백이 살아 있는 채광 중심 거실',
    style: '모던 미니멀',
    ageGroup: '20·30대',
    image: '/src/assets/images/interior_modern_young_1796265905526.jpg',
    summary: '소파를 벽에서 한 걸음 떼어 창가 햇살을 마주 보게 배치한 밝고 경쾌한 거실입니다.',
    furnitureTip: '무거운 사각 테이블 대신 가벼운 원형 테이블을 두면 동선이 넓어지고 가구 이동이 훨씬 쉬워집니다.',
    spaceSize: '20평대 · 신혼 및 1~2인 가구',
  },
  {
    id: 'wood-young',
    title: '햇살 창가 원목 홈카페 서재',
    style: '내추럴 우드',
    ageGroup: '20·30대',
    image: '/src/assets/images/interior_wood_young_1796265906462.jpg',
    summary: '원목 테이블을 창가에 나란히 두어 재택근무와 여유로운 커피 시간을 함께 누리는 공간입니다.',
    furnitureTip: '모듈형 오픈 책장을 파티션처럼 세워 두면 시야를 가리지 않으면서도 거실과 작업 공간을 자연스럽게 나눌 수 있습니다.',
    spaceSize: '20평대 · 재택 및 취미 공간',
  },
  {
    id: 'french-middle',
    title: '대화가 모이는 크림 프렌치 거실',
    style: '따뜻한 프렌치',
    ageGroup: '40·50대',
    image: '/src/assets/images/interior_french_middle_1796265906395.jpg',
    summary: '부드러운 곡선형 소파와 원형 식탁을 마주 보게 배치해 가족이 자연스럽게 모이는 공간입니다.',
    furnitureTip: '곡선형 암체어를 소파와 사선으로 배치하면 시선이 편안하게 이어지고 응접실 같은 아늑함이 살아납니다.',
    spaceSize: '30평대 · 가족 중심 거실',
  },
  {
    id: 'wood-middle',
    title: '자연이 스며든 월넛 가족 거실',
    style: '내추럴 우드',
    ageGroup: '40·50대',
    image: '/src/assets/images/interior_wood_middle_1796265906469.jpg',
    summary: '낮은 원목 수납장과 대형 관엽 식물로 안정감과 생기를 동시에 채운 가족 휴식 공간입니다.',
    furnitureTip: '키가 낮은 수납장을 벽면에 길게 두고 큰 화분을 창 옆에 세우면 천장이 높아 보이고 거실이 훨씬 넓어집니다.',
    spaceSize: '40평대 · 온 가족 휴식 공간',
  },
  {
    id: 'modern-senior',
    title: '동선이 넓고 안전한 시니어 맞춤 거실',
    style: '모던 미니멀',
    ageGroup: '60대 이상',
    image: '/src/assets/images/interior_modern_senior_1796265906531.jpg',
    summary: '가구 사이 통로를 넉넉히 비우고, 허리를 탄탄히 받쳐 주는 안락의자를 중심으로 꾸민 공간입니다.',
    furnitureTip: '걸림돌이 될 수 있는 작은 스툴이나 전선을 정리하고, 소파와 1인 체어 간격을 넓혀 편안한 보행 동선을 확보했습니다.',
    spaceSize: '30평대 · 시니어 배려 공간',
  },
  {
    id: 'french-senior',
    title: '여유로운 티타임이 흐르는 클래식 거실',
    style: '따뜻한 프렌치',
    ageGroup: '60대 이상',
    image: '/src/assets/images/interior_french_senior_1796265907326.jpg',
    summary: '창가 햇빛 아래 푹신한 안락의자 네 개를 둥글게 모아 차와 담소를 나누기 좋은 공간입니다.',
    furnitureTip: '낮은 원형 티 테이블을 가운데 두고 팔걸이가 넓은 의자를 둘러 배치하면 오랜 시간 앉아 이야기 나누기에 편안합니다.',
    spaceSize: '30~40평대 · 다과 및 손님맞이 공간',
  },
];

export default function InteriorGallery() {
  const [selectedStyle, setSelectedStyle] = useState<InteriorStyle>('전체');
  const [selectedAge, setSelectedAge] = useState<AgeGroup>('전체');
  const [activeItem, setActiveItem] = useState<InteriorItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!activeItem) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveItem(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeItem]);

  const filteredItems = GALLERY_ITEMS.filter((item) => {
    const matchesStyle = selectedStyle === '전체' || item.style === selectedStyle;
    const matchesAge = selectedAge === '전체' || item.ageGroup === selectedAge;
    return matchesStyle && matchesAge;
  });

  const handleResetFilters = () => {
    setSelectedStyle('전체');
    setSelectedAge('전체');
  };

  return (
    <section id="interior-gallery" aria-labelledby="gallery-heading" className="mt-10 sm:mt-14">
      {/* 섹션 제목 */}
      <div className="mb-7 flex flex-col gap-1.5 border-b border-[#3b2317]/20 pb-5 sm:mb-8">
        <p className="text-base font-semibold text-[#3b2317] sm:text-lg">
          인테리어 영감 모음
        </p>
        <h2
          id="gallery-heading"
          className="text-3xl font-bold tracking-tight text-[#1e110b] sm:text-4xl"
        >
          스타일별 · 연령별 홈인테리어 갤러리
        </h2>
      </div>

      {/* 스타일별 · 연령별 필터 바 */}
      <div className="mb-8 rounded-2xl border border-[#e6d6c2] bg-[#fffdf9] p-6 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          {/* 스타일별 */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-4">
            <span className="shrink-0 text-base font-bold text-[#23140d]">
              스타일별
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="인테리어 스타일 선택">
              {STYLE_FILTERS.map((style) => {
                const isSelected = selectedStyle === style;
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setSelectedStyle(style)}
                    aria-pressed={isSelected}
                    className={`cursor-pointer whitespace-nowrap shrink-0 rounded-xl px-4 py-2.5 text-base font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84e10] ${
                      isSelected
                        ? 'bg-[#3b2317] text-[#fffdf9]'
                        : 'border border-[#e6d6c2] bg-[#faf3e8] text-[#543d30] hover:border-[#c84e10] hover:text-[#23140d]'
                    }`}
                  >
                    {style}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 연령별 */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-4">
            <span className="shrink-0 text-base font-bold text-[#23140d]">
              연령별
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="연령대 선택">
              {AGE_FILTERS.map((age) => {
                const isSelected = selectedAge === age;
                return (
                  <button
                    key={age}
                    type="button"
                    onClick={() => setSelectedAge(age)}
                    aria-pressed={isSelected}
                    className={`cursor-pointer whitespace-nowrap shrink-0 rounded-xl px-4 py-2.5 text-base font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84e10] ${
                      isSelected
                        ? 'bg-[#c84e10] text-[#fffdf9]'
                        : 'border border-[#e6d6c2] bg-[#faf3e8] text-[#543d30] hover:border-[#c84e10] hover:text-[#23140d]'
                    }`}
                  >
                    {age}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 갤러리 카드 목록 또는 빈 상태 */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-5 rounded-3xl border border-[#e6d6c2] bg-[#fffdf9] px-6 py-16 text-center">
          <p className="text-xl font-bold text-[#23140d] sm:text-2xl">
            선택하신 스타일과 연령대에 맞는 공간이 아직 준비 중이에요.
          </p>
          <p className="text-lg text-[#543d30]">
            전체 보기를 누르면 모든 스타일과 연령대의 인테리어를 살펴보실 수 있습니다.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#3b2317] px-6 py-3 text-base font-semibold text-[#fffdf9] transition-colors hover:bg-[#543425] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84e10] focus-visible:ring-offset-2"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>전체 보기</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {filteredItems.map((item) => {
            const isBroken = failedImages[item.id];
            return (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#e6d6c2] bg-[#fffdf9] transition-transform duration-200 hover:-translate-y-1"
              >
                <button
                  type="button"
                  onClick={() => setActiveItem(item)}
                  className="flex h-full cursor-pointer flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c84e10]"
                >
                  {/* 4:3 인테리어 사진 */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#faf3e8]">
                    {isBroken ? (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-[#7d5c46]">
                        <Home className="h-8 w-8" aria-hidden="true" />
                        <span className="text-base font-semibold">{item.title}</span>
                      </div>
                    ) : (
                      <img
                        src={item.image}
                        alt={`${item.style} ${item.ageGroup} 인테리어 - ${item.title}`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    )}
                  </div>

                  {/* 카드 본문 */}
                  <div className="flex flex-1 flex-col justify-between p-7">
                    <div className="space-y-3">
                      {/* 정적 메타데이터: 캡슐/배지 없이 깔끔한 구분자 텍스트 */}
                      <div className="flex flex-wrap items-center gap-2 text-base font-semibold text-[#c84e10]">
                        <span>{item.style}</span>
                        <span aria-hidden="true" className="text-[#cbb59d]">
                          ·
                        </span>
                        <span>{item.ageGroup}</span>
                      </div>

                      <h3 className="text-2xl font-bold leading-snug text-[#23140d] text-balance">
                        {item.title}
                      </h3>

                      <p className="text-lg leading-relaxed text-[#543d30]">
                        {item.summary}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-[#efe2d2] pt-4 text-base font-semibold text-[#3b2317] group-hover:text-[#c84e10]">
                      자세히 보기 →
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* 상세 보기 모달 (라이트박스) */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-interior-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e110b]/75 p-4 sm:p-6"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#e6d6c2] bg-[#fffdf9] p-6 sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-base font-semibold text-[#c84e10]">
                  <span>{activeItem.style}</span>
                  <span aria-hidden="true" className="text-[#cbb59d]">
                    ·
                  </span>
                  <span>{activeItem.ageGroup}</span>
                  <span aria-hidden="true" className="text-[#cbb59d]">
                    ·
                  </span>
                  <span className="text-[#6e5242]">{activeItem.spaceSize}</span>
                </div>
                <h3
                  id="modal-interior-title"
                  className="text-2xl font-bold text-[#23140d] sm:text-3xl"
                >
                  {activeItem.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="닫기"
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#e6d6c2] bg-[#faf3e8] text-[#23140d] transition-colors hover:bg-[#3b2317] hover:text-[#fffdf9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84e10]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#faf3e8]">
              {failedImages[activeItem.id] ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#7d5c46]">
                  <Home className="h-10 w-10" aria-hidden="true" />
                  <span className="text-lg font-semibold">{activeItem.title}</span>
                </div>
              ) : (
                <img
                  src={activeItem.image}
                  alt={`${activeItem.style} ${activeItem.ageGroup} 인테리어 - ${activeItem.title}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            <div className="mt-6 space-y-5">
              <p className="text-lg leading-relaxed text-[#543d30] sm:text-xl">
                {activeItem.summary}
              </p>

              <div className="border-t border-[#efe2d2] pt-5">
                <p className="mb-1.5 text-base font-bold text-[#c84e10]">
                  가구 배치 포인트
                </p>
                <p className="text-lg leading-relaxed text-[#23140d]">
                  {activeItem.furnitureTip}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
