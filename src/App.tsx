/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { type ChangeEvent, type DragEvent, useEffect, useRef, useState } from 'react';
import { Armchair, Camera, CheckCircle2, Compass, HeartHandshake } from 'lucide-react';
import InteriorGallery from './components/InteriorGallery';
import SchedulePlanner from './components/SchedulePlanner';
import EmpathyConnect from './components/EmpathyConnect';
import ProjectDownload from './components/ProjectDownload';

interface StrengthItem {
  order: string;
  title: string;
  description: string;
  icon: typeof Armchair;
  targetId?: string;
  actionLabel?: string;
}

const STRENGTHS: StrengthItem[] = [
  {
    order: '첫째',
    title: '집 가구 이동 인테리어하기',
    description:
      '공간의 흐름을 새롭게 바라보고, 가구를 직접 옮겨 배치하며 따뜻하고 편안한 분위기를 만듭니다.',
    icon: Armchair,
    targetId: 'interior-gallery',
    actionLabel: '인테리어 영감 모음 보기 →',
  },
  {
    order: '둘째',
    title: '맡은 일은 책임감 있게 끝까지 해내기',
    description:
      '주어진 역할의 크고 작음과 상관없이 끝까지 마음을 다해 성실하게 마무리합니다.',
    icon: CheckCircle2,
    targetId: 'schedule-planner',
    actionLabel: '일정관리 표 계획하기 →',
  },
  {
    order: '셋째',
    title: '다른 사람의 이야기를 잘 들어주고 공감하기',
    description:
      '상대의 말과 마음에 귀를 기울이고, 따뜻한 시선으로 함께 느끼며 편안한 대화를 나눕니다.',
    icon: HeartHandshake,
    targetId: 'empathy-connect',
    actionLabel: '카카오톡 · 소셜 대화하기 →',
  },
];

const PHOTO_STORAGE_KEY = 'kwonmi_profile_photo';

export default function App() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(() => {
    try {
      return localStorage.getItem(PHOTO_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [isDragging, setIsDragging] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [heroImageError, setHeroImageError] = useState(false);

  useEffect(() => {
    try {
      if (photoUrl) {
        localStorage.setItem(PHOTO_STORAGE_KEY, photoUrl);
      } else {
        localStorage.removeItem(PHOTO_STORAGE_KEY);
      }
    } catch {
      // 브라우저 저장 공간 한도를 초과해도 현재 화면에서는 사진을 계속 표시합니다.
    }
  }, [photoUrl]);

  const loadImageFile = (file: File | undefined) => {
    if (!file) {
      return;
    }
    if (!file.type.startsWith('image/')) {
      setPhotoError('이미지 파일만 추가할 수 있어요.');
      return;
    }
    setPhotoError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    loadImageFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setIsDragging(false);
    loadImageFile(event.dataTransfer.files?.[0]);
  };

  const handleRemovePhoto = () => {
    setPhotoUrl(null);
    setPhotoError(null);
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (!element) {
      return;
    }
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    element.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="hermes-backdrop min-h-screen text-[#23140d] selection:bg-[#fde2cc] selection:text-[#23140d]">
      {/* 에르메스 박스 리본을 닮은 상단 에스프레소 브라운 포인트 라인 */}
      <div className="h-2.5 w-full bg-[#3b2317]" aria-hidden="true" />

      <main className="mx-auto max-w-6xl px-6 py-10 sm:px-10 sm:py-14 lg:px-12 lg:py-16">
            {/* 히어로: 에르메스 실크 배경 위 반사이즈 컴팩트 구성 */}
            <section
              aria-labelledby="hero-title"
              className="relative flex flex-col items-center justify-between gap-3 overflow-hidden rounded-2xl border border-[#3b2317]/30 bg-[#e2661f] px-6 py-4 text-center sm:flex-row sm:px-8 sm:py-5 sm:text-left"
            >
              {!heroImageError && (
                <img
                  src="/src/assets/images/hero_hermes_silk_backdrop_1796266853734.jpg"
                  alt="오렌지 실크와 새들 스티치 장식이 어우러진 배경"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImageError(true)}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#23140d]/45 via-[#23140d]/35 to-[#23140d]/45"
              />

              <h1
                id="hero-title"
                className="relative z-10 text-xl font-bold tracking-tight text-[#fffdf9] sm:text-2xl"
              >
                오늘보다 내일 더 멋진 권미
              </h1>

              <button
                type="button"
                onClick={() => scrollToSection('profile-section')}
                className="relative z-10 cursor-pointer whitespace-nowrap shrink-0 rounded-xl bg-[#fffdf9] px-5 py-2.5 text-sm font-semibold text-[#23140d] transition-colors duration-200 hover:bg-[#fde8d4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fffdf9] focus-visible:ring-offset-2 focus-visible:ring-offset-[#3b2317] sm:text-base"
              >
                소개 살펴보기
              </button>
            </section>

            {/* 내 소개: 동그란 빈 사진 자리 + 이름 + 한마디 */}
            <section
              id="profile-section"
              aria-labelledby="profile-name"
              className="mt-6 rounded-3xl border border-[#e6d6c2] bg-[#fffdf9] p-8 sm:mt-8 sm:p-12 lg:p-14"
            >
              <div className="flex flex-col items-center gap-8 text-center md:flex-row md:items-center md:gap-12 md:text-left">
                {/* 사진 자리: 클릭하거나 끌어다 놓아 사진 추가 */}
                <div className="flex shrink-0 flex-col items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                    aria-label="사진 파일 선택"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(event) => {
                      event.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    aria-label={photoUrl ? '사진 바꾸기' : '사진 추가하기'}
                    className={`group relative flex h-44 w-44 cursor-pointer items-center justify-center overflow-hidden rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84e10] focus-visible:ring-offset-4 sm:h-52 sm:w-52 ${
                      photoUrl
                        ? 'border border-[#dcc8b2] bg-[#faf3e8]'
                        : isDragging
                          ? 'border-2 border-dashed border-[#c84e10] bg-[#fff1e4]'
                          : 'border-2 border-dashed border-[#cfa980] bg-[#faf3e8] hover:border-[#c84e10] hover:bg-[#fff3e6]'
                    }`}
                  >
                    {photoUrl ? (
                      <>
                        <img
                          src={photoUrl}
                          alt="권미 사진"
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-[#23140d]/55 text-base font-semibold text-[#fffdf9] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                          사진 바꾸기
                        </span>
                      </>
                    ) : (
                      <span className="flex flex-col items-center gap-2 px-4 text-[#7d5c46] transition-colors duration-200 group-hover:text-[#c84e10]">
                        <Camera className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
                        <span className="text-base font-medium sm:text-lg">
                          사진 추가
                        </span>
                      </span>
                    )}
                  </button>

                  {photoUrl && (
                    <div className="flex items-center gap-3 text-sm font-medium">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="cursor-pointer whitespace-nowrap text-[#c84e10] transition-colors hover:text-[#9f3b08] focus-visible:outline-none focus-visible:underline"
                      >
                        사진 바꾸기
                      </button>
                      <span className="text-[#cbb59d]" aria-hidden="true">
                        ·
                      </span>
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="cursor-pointer whitespace-nowrap text-[#6e5242] transition-colors hover:text-[#23140d] focus-visible:outline-none focus-visible:underline"
                      >
                        사진 지우기
                      </button>
                    </div>
                  )}

                  {photoError && (
                    <p role="alert" className="text-sm font-medium text-[#b91c1c]">
                      {photoError}
                    </p>
                  )}
                </div>

                {/* 이름과 한마디 */}
                <div className="flex-1 space-y-5">
                  <div className="space-y-2">
                    <p className="text-base font-semibold tracking-tight text-[#c84e10] sm:text-lg">
                      안녕하세요, 저를 소개합니다
                    </p>
                    <h2
                      id="profile-name"
                      className="text-5xl font-bold tracking-tight text-[#23140d] sm:text-6xl"
                    >
                      권미
                    </h2>
                  </div>

                  <div className="space-y-3 pt-1">
                    <p className="font-editorial text-2xl font-bold leading-snug text-[#23140d] text-balance sm:text-3xl">
                      “오늘보다 내일 더 멋진 나를 만들어 가는 사람!”
                    </p>
                    <p className="max-w-3xl text-lg leading-relaxed text-[#543d30] sm:text-xl">
                      항상 긍정적인 마음으로 배우고 도전하며, 주변 사람들과 함께 행복을 나누는 사람이 되고 싶습니다.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* 가운데: 잘하는 일 3가지 카드 */}
            <section aria-labelledby="strengths-heading" className="mt-10 sm:mt-14">
              <div className="mb-7 flex flex-col gap-1.5 border-b border-[#3b2317]/20 pb-5 sm:mb-9">
                <p className="text-base font-semibold text-[#3b2317] sm:text-lg">
                  저의 강점
                </p>
                <h2
                  id="strengths-heading"
                  className="text-3xl font-bold tracking-tight text-[#1e110b] sm:text-4xl"
                >
                  잘하는 일 3가지
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-7">
                {STRENGTHS.map((item) => {
                  const Icon = item.icon;
                  const scrollToTarget = () => {
                    if (!item.targetId) {
                      return;
                    }
                    const element = document.getElementById(item.targetId);
                    if (!element) {
                      return;
                    }
                    const prefersReducedMotion = window.matchMedia(
                      '(prefers-reduced-motion: reduce)',
                    ).matches;
                    element.scrollIntoView({
                      behavior: prefersReducedMotion ? 'auto' : 'smooth',
                      block: 'start',
                    });
                  };

                  if (item.targetId) {
                    return (
                      <article
                        key={item.order}
                        className="group flex flex-col rounded-2xl border border-[#e6d6c2] bg-[#fffdf9] transition-transform duration-200 hover:-translate-y-1 hover:border-[#c84e10]"
                      >
                        <button
                          type="button"
                          onClick={scrollToTarget}
                          className="flex h-full cursor-pointer flex-col justify-between p-8 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c84e10] rounded-2xl"
                        >
                          <div className="space-y-5">
                            <div className="flex items-center justify-between">
                              <span className="text-base font-semibold text-[#c84e10] sm:text-lg">
                                {item.order}
                              </span>
                              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fff0e2] text-[#c84e10]">
                                <Icon className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
                              </div>
                            </div>

                            <h3 className="text-2xl font-bold leading-snug text-[#23140d] text-balance">
                              {item.title}
                            </h3>

                            <p className="text-lg leading-relaxed text-[#543d30]">
                              {item.description}
                            </p>
                          </div>

                          {item.actionLabel && (
                            <span className="mt-6 border-t border-[#efe2d2] pt-4 text-base font-semibold text-[#c84e10] transition-colors group-hover:text-[#9f3b08]">
                              {item.actionLabel}
                            </span>
                          )}
                        </button>
                      </article>
                    );
                  }

                  return (
                    <article
                      key={item.order}
                      className="flex flex-col justify-between rounded-2xl border border-[#e6d6c2] bg-[#fffdf9] p-8 transition-transform duration-200 hover:-translate-y-1"
                    >
                      <div className="space-y-5">
                        <div className="flex items-center justify-between">
                          <span className="text-base font-semibold text-[#c84e10] sm:text-lg">
                            {item.order}
                          </span>
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fff0e2] text-[#c84e10]">
                            <Icon className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
                          </div>
                        </div>

                        <h3 className="text-2xl font-bold leading-snug text-[#23140d] text-balance">
                          {item.title}
                        </h3>

                        <p className="text-lg leading-relaxed text-[#543d30]">
                          {item.description}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* 아래: 하고 싶은 일 */}
            <section
              aria-labelledby="aspiration-heading"
              className="mt-10 rounded-3xl border border-[#e6d6c2] bg-[#fff7ec] p-8 sm:mt-14 sm:p-12 lg:p-14"
            >
              <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#3b2317] text-[#fff7ec]">
                  <Compass className="h-8 w-8" strokeWidth={2} aria-hidden="true" />
                </div>

                <div className="space-y-3">
                  <h2
                    id="aspiration-heading"
                    className="text-lg font-semibold text-[#c84e10] sm:text-xl"
                  >
                    앞으로 하고 싶은 일
                  </h2>
                  <p className="text-2xl font-bold leading-snug text-[#23140d] text-balance sm:text-3xl lg:text-4xl">
                    새로운 경험을 하며 즐겁고 의미 있는 추억 만들기
                  </p>
                </div>
              </div>
            </section>

            {/* 스타일별 · 연령별 홈인테리어 갤러리 */}
            <InteriorGallery />

            {/* 끝까지 해내는 일정관리 표 */}
            <SchedulePlanner />

            {/* 카카오톡 · 소셜 채널로 이야기 나누기 */}
            <EmpathyConnect />

            {/* 전체 파일 압축파일 내려받기 */}
            <ProjectDownload />
      </main>

      {/* 하단 에스프레소 브라운 마감 라인 */}
      <div className="h-2.5 w-full bg-[#3b2317]" aria-hidden="true" />
    </div>
  );
}
