# Content Studio (AI 콘텐츠 제작소)

**Content Studio**는 구글의 최신 **Gemini 3** AI 모델을 활용하여 앱 아이디어 분석, 썸네일 기획, 그리고 콘텐츠 생성을 돕는 웹 애플리케이션입니다.

## 🚀 주요 기능

### 1. 아이디어 분석 및 기획 (Idea Analysis)
- 사용자가 입력한 앱 아이디어를 **Gemini 3 Pro** 모델이 분석합니다.
- 앱의 핵심 가치, 영문 명칭, 주요 기능(단계별), 그리고 시각적 테마를 자동으로 도출합니다.

### 2. 썸네일 프롬프트 생성 (Smart Prompting)
- 분석된 내용을 바탕으로 **고품질 3D 일러스트레이션**을 위한 **전문적인 영문 프롬프트**를 생성합니다.
- 프롬프트의 의도를 쉽게 파악할 수 있도록 **한글 설명**도 함께 제공합니다.
- **안전한 생성**: 모든 프롬프트는 안전 필터를 고려하여 생성되며, 필요 시 '안전 모드'로 재생성할 수 있습니다.

### 3. 유연한 썸네일 워크플로우 (Flexible Workflow)
- **Gemini 연동**: 앱 내에서 버튼 하나로 [Google Gemini](https://gemini.google.com) 사이트로 이동하여, 생성된 프롬프트로 자유롭게 이미지를 생성할 수 있습니다.
- **이미지 업로드 & 변환**: 생성한 이미지를 드래그 앤 드롭으로 업로드하면, 자동으로 **WebP 포맷**으로 변환을 준비하고 다음 콘텐츠 제작 단계로 연결됩니다.

### 4. 마크다운 콘텐츠 생성
- 썸네일과 분석된 정보를 바탕으로 블로그나 문서에 사용할 수 있는 구조화된 마크다운 콘텐츠를 생성합니다.

## 🛠 기술 스택

- **Frontend**: React (TypeScript), Vite
- **Styling**: Tailwind CSS
- **AI Integration**: Google Generative AI SDK (Gemini 3 Pro / Flash)
- **Deployment**: GitHub Actions (GitHub Pages)

## 📦 설치 및 실행

```bash
# 저장소 복제
git clone https://github.com/aklabs-84/contents-studio.git

# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
```

## 🔑 환경 변수 설정

Google AI API 사용을 위해 API 키 설정이 필요합니다. 앱 실행 후 설정 모달을 통해 키를 입력하거나 `.env` 파일을 구성하세요.

---
© 2026 Content Studio. Powered by Google Gemini.
