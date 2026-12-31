import { lazy, Suspense, useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { Button, Input, Typography, theme } from 'antd';
import { Link } from 'react-router-dom';
import Scene from '../components/Scene';
import AsciiWaves from '../components/AsciiWaves';
import TabNavigation from '../components/TabNavigation';
import { maleniaColors, maleniaSymbols } from '../components/malenia/defaults';
import { solaireColors, solaireSymbols } from '../components/solaire/defaults';
import { useLang } from '../i18n/LangContext';
import type { Language } from '../i18n/LangContext';
import './WavesPage.css';

const AsciiMalenia = lazy(() => import('../components/AsciiMalenia'));
const AsciiSolaire = lazy(() => import('../components/AsciiSolaire'));

const initialSettings = {
    size: 480,
    speed: 1,
    intensity: 1,
    fontSize: 10,
    shore: 0.5,
    slope: 0.8,
    fps: 30,
    symbols: '.,:~+=ox%#@',
    paused: false,
};

const initialColors = {
    background: '#030609',
    ocean: '#126284',
    shallow: '#32dbc9',
    foam: '#efffff',
    sand: '#edac69',
};

const sliders = [
    {
        key: 'size',
        ru: 'Сторона квадрата',
        en: 'Square size',
        min: 200,
        max: 680,
        step: 10,
        unit: 'px',
    },
    {
        key: 'speed',
        ru: 'Скорость',
        en: 'Speed',
        min: 0,
        max: 4,
        step: 0.05,
        unit: '×',
    },
    {
        key: 'intensity',
        ru: 'Интенсивность',
        en: 'Intensity',
        min: 0,
        max: 2,
        step: 0.05,
        unit: '',
    },
    {
        key: 'fontSize',
        ru: 'Размер символов',
        en: 'Glyph size',
        min: 5,
        max: 48,
        step: 1,
        unit: 'px',
    },
    {
        key: 'shore',
        ru: 'Положение берега',
        en: 'Shore position',
        min: 0,
        max: 1,
        step: 0.01,
        unit: '',
    },
    {
        key: 'slope',
        ru: 'Наклон берега',
        en: 'Shore slope',
        min: -2,
        max: 2,
        step: 0.05,
        unit: '',
    },
    {
        key: 'fps',
        ru: 'Кадры в секунду',
        en: 'Frames per second',
        min: 1,
        max: 60,
        step: 1,
        unit: 'fps',
    },
] as const;

type Settings = typeof initialSettings;
type Palette = typeof initialColors;
type SliderKey = (typeof sliders)[number]['key'];
type ColorKey = keyof Palette;
type Localized = Record<Language, string>;
type ColorLabels = Record<ColorKey, Localized>;
type Profile = { settings: Settings; colors: Palette };
type SceneOptions = Omit<Settings, 'size'> & { colors: Palette };

type SceneConfig = {
    key: string;
    label: Localized;
    colors: Palette;
    colorLabels: ColorLabels;
    render: (options: SceneOptions) => ReactNode;
    settings?: Partial<Settings>;
    intensityLabel?: Localized;
    hiddenSliders?: readonly SliderKey[];
    fontSizeRange?: { min: number; max: number };
    customSymbols?: boolean;
    credit?: { href: string; label: string };
};

const waveColorLabels: ColorLabels = {
    background: { ru: 'Фон', en: 'Background' },
    ocean: { ru: 'Глубина', en: 'Deep water' },
    shallow: { ru: 'Мелководье', en: 'Shallow water' },
    foam: { ru: 'Пена', en: 'Foam' },
    sand: { ru: 'Песок', en: 'Sand' },
};

const sceneColorLabels: ColorLabels = {
    background: { ru: 'Фон', en: 'Background' },
    ocean: { ru: 'Тени', en: 'Shadow' },
    shallow: { ru: 'Полутона', en: 'Midtone' },
    foam: { ru: 'Свет', en: 'Light' },
    sand: { ru: 'Акцент', en: 'Accent' },
};

const shoreSliders = ['shore', 'slope'] as const;
const simpleSceneSliders = [...shoreSliders, 'fontSize'] as const;
const detailedFontSize = { min: 2, max: 14 };

function renderSimpleScene(name: ComponentProps<typeof Scene>['name']) {
    return (options: SceneOptions) => <Scene name={name} {...options} />;
}

// One configuration per scene: adding a tab only requires one registry entry.
const scenes = [
    {
        key: 'wave',
        label: { ru: 'Wave', en: 'Wave' },
        colors: initialColors,
        colorLabels: waveColorLabels,
        customSymbols: true,
        render: (options) => (
            <AsciiWaves
                {...options}
                width="100%"
                height="100%"
                style={{ position: 'absolute', inset: 0 }}
            />
        ),
    },
    {
        key: 'moon',
        label: { ru: 'Луна', en: 'Moon' },
        colors: {
            background: '#080c1b',
            ocean: '#475479',
            shallow: '#9bb3de',
            foam: '#fff6e1',
            sand: '#ff9355',
        },
        colorLabels: sceneColorLabels,
        hiddenSliders: simpleSceneSliders,
        intensityLabel: { ru: 'Высота прыжков', en: 'Jump height' },
        render: renderSimpleScene('Moon'),
    },
    {
        key: 'embers',
        label: { ru: 'Костёр', en: 'Embers' },
        colors: {
            background: '#100e19',
            ocean: '#453548',
            shallow: '#ac97ac',
            foam: '#fff1b8',
            sand: '#ff672f',
        },
        colorLabels: sceneColorLabels,
        hiddenSliders: simpleSceneSliders,
        intensityLabel: { ru: 'Высота пламени', en: 'Flame height' },
        render: renderSimpleScene('Embers'),
    },
    {
        key: 'beacon',
        label: { ru: 'Маяк', en: 'Beacon' },
        colors: {
            background: '#050e21',
            ocean: '#23446a',
            shallow: '#60adbf',
            foam: '#fff6cd',
            sand: '#ffa35b',
        },
        colorLabels: sceneColorLabels,
        hiddenSliders: simpleSceneSliders,
        intensityLabel: { ru: 'Высота волн', en: 'Wave height' },
        render: renderSimpleScene('Beacon'),
    },
    {
        key: 'malenia',
        label: { ru: 'Маления', en: 'Malenia' },
        colors: maleniaColors,
        colorLabels: {
            background: { ru: 'Фон', en: 'Background' },
            ocean: { ru: 'Тени брони', en: 'Armour shadows' },
            shallow: { ru: 'Сталь', en: 'Steel' },
            foam: { ru: 'Блики', en: 'Highlights' },
            sand: { ru: 'Плащ и лепестки', en: 'Cape and petals' },
        },
        settings: { fontSize: 3, symbols: maleniaSymbols },
        intensityLabel: { ru: 'Сила ветра', en: 'Wind strength' },
        hiddenSliders: shoreSliders,
        fontSizeRange: detailedFontSize,
        customSymbols: true,
        credit: {
            href: 'https://www.instagram.com/reel/DgQSV2bz4Xj/',
            label: '@dwcminh.ascii',
        },
        render: (options) => (
            <Suspense fallback={null}>
                <AsciiMalenia {...options} variant={2} />
            </Suspense>
        ),
    },
    {
        key: 'solaire',
        label: { ru: 'Солер', en: 'Solaire' },
        colors: solaireColors,
        colorLabels: {
            background: { ru: 'Ночное небо', en: 'Night sky' },
            ocean: { ru: 'Сталь и тени', en: 'Steel & shadows' },
            shallow: { ru: 'Хвоя', en: 'Evergreen' },
            foam: { ru: 'Снег и ткань', en: 'Snow & cloth' },
            sand: { ru: 'Золотые огни', en: 'Golden lights' },
        },
        settings: { fontSize: 3, symbols: solaireSymbols },
        intensityLabel: { ru: 'Интенсивность снега', en: 'Snowfall intensity' },
        hiddenSliders: shoreSliders,
        fontSizeRange: detailedFontSize,
        customSymbols: true,
        render: (options) => (
            <Suspense fallback={null}>
                <AsciiSolaire {...options} />
            </Suspense>
        ),
    },
] as const satisfies readonly SceneConfig[];

type SceneKey = (typeof scenes)[number]['key'];

function defaultProfile(scene: SceneConfig): Profile {
    return {
        settings: { ...initialSettings, ...scene.settings },
        colors: { ...scene.colors },
    };
}

const colorKeys = Object.keys(initialColors) as ColorKey[];

const copy = {
    ru: {
        back: 'К списку дел',
        title: 'ASCII-фоны',
        settings: 'Настройки',
        palette: 'Палитра',
        symbols: 'Набор символов',
        symbolHint: 'От самых лёгких к самым плотным.',
        pause: 'Пауза',
        resume: 'Продолжить',
        reset: 'Сбросить',
    },
    en: {
        back: 'Back to to-do list',
        title: 'ASCII backgrounds',
        settings: 'Settings',
        palette: 'Palette',
        symbols: 'Character set',
        symbolHint: 'Order characters from faintest to densest.',
        pause: 'Pause',
        resume: 'Resume',
        reset: 'Reset',
    },
};

export default function WavesPage() {
    const { token } = theme.useToken();
    const { lang } = useLang();
    const t = copy[lang];
    const [activeKey, select] = useState<SceneKey>('wave');
    const scene: SceneConfig = scenes.find(({ key }) => key === activeKey)!;
    const [profiles, update] = useState<Partial<Record<SceneKey, Profile>>>({});
    const { settings, colors } = profiles[activeKey] ?? defaultProfile(scene);
    const { size, ...sceneOptions } = settings;

    function changeSettings(patch: Partial<Settings>) {
        update((all) => {
            const profile = all[activeKey] ?? defaultProfile(scene);
            return {
                ...all,
                [activeKey]: {
                    ...profile,
                    settings: { ...profile.settings, ...patch },
                },
            };
        });
    }

    function changeColor(key: ColorKey, value: string) {
        update((all) => {
            const profile = all[activeKey] ?? defaultProfile(scene);
            return {
                ...all,
                [activeKey]: {
                    ...profile,
                    colors: { ...profile.colors, [key]: value },
                },
            };
        });
    }

    function reset() {
        update((all) => ({ ...all, [activeKey]: defaultProfile(scene) }));
    }

    return (
        <main
            className="waves-page"
            style={{
                background: token.colorBgLayout,
                color: token.colorText,
                accentColor: token.colorPrimary,
            }}
        >
            <div className="waves-page__inner">
                <Link to="/" style={{ color: token.colorLink }}>
                    ‹ {t.back}
                </Link>
                <header className="waves-page__heading">
                    <Typography.Title>{t.title}</Typography.Title>
                </header>

                <TabNavigation<SceneKey>
                    items={scenes.map(({ key, label }) => ({ key, label: label[lang] }))}
                    activeKey={activeKey}
                    onChange={select}
                >
                    <div
                        aria-label={scene.label[lang]}
                        role="img"
                        className="waves-page__preview"
                        style={{ width: size, backgroundColor: colors.background }}
                    >
                        {scene.render({ ...sceneOptions, colors })}
                    </div>

                    {scene.credit && (
                        <Typography.Paragraph style={{ textAlign: 'center', marginTop: 8, marginBottom: 0 }} type="secondary">
                            {lang === 'ru' ? 'Вдохновение: ' : 'Inspired by: '}
                            <a href={scene.credit.href} target="_blank" rel="noopener noreferrer">{scene.credit.label}</a>
                        </Typography.Paragraph>
                    )}

                    <section
                        className="waves-page__panel"
                        aria-labelledby="waves-settings"
                        style={{
                            background: token.colorBgContainer,
                            borderColor: token.colorBorderSecondary,
                        }}
                    >
                        <div className="waves-page__toolbar">
                            <Typography.Title id="waves-settings" level={2}>
                                {t.settings}
                            </Typography.Title>
                            <div className="waves-page__actions">
                                <Button
                                    onClick={() => changeSettings({ paused: !settings.paused })}
                                >
                                    {settings.paused ? t.resume : t.pause}
                                </Button>
                                <Button onClick={reset}>{t.reset}</Button>
                            </div>
                        </div>
                        <div className="waves-page__sliders">
                            {sliders
                                .filter(({ key }) => !scene.hiddenSliders?.includes(key))
                                .map(({ key, min, max, step, unit, ...label }) => (
                                    <div className="waves-page__slider" key={key}>
                                        <label htmlFor={`waves-${key}`}>
                                            {key === 'intensity' && scene.intensityLabel
                                                ? scene.intensityLabel[lang]
                                                : label[lang]}
                                        </label>
                                        <span
                                            className="waves-page__value"
                                            aria-hidden="true"
                                        >
                                            {settings[key].toLocaleString(lang)}{' '}
                                            {unit}
                                        </span>
                                        <input
                                            id={`waves-${key}`}
                                            type="range"
                                            min={key === 'fontSize' ? scene.fontSizeRange?.min ?? min : min}
                                            max={key === 'fontSize' ? scene.fontSizeRange?.max ?? max : max}
                                            step={step}
                                            value={settings[key]}
                                            onChange={(event) => {
                                                const value =
                                                    event.currentTarget
                                                        .valueAsNumber;
                                                changeSettings({ [key]: value });
                                            }}
                                        />
                                    </div>
                                ))}
                        </div>

                        {scene.customSymbols && (
                            <div className="waves-page__symbols">
                                <label htmlFor="waves-symbols">{t.symbols}</label>
                                <Input
                                    id="waves-symbols"
                                    aria-describedby="waves-symbol-hint"
                                    maxLength={64}
                                    value={settings.symbols}
                                    onChange={(event) => {
                                        const symbols = event.currentTarget.value;
                                        changeSettings({ symbols });
                                    }}
                                />
                                <Typography.Text
                                    id="waves-symbol-hint"
                                    type="secondary"
                                >
                                    {t.symbolHint}
                                </Typography.Text>
                            </div>
                        )}

                        <fieldset className="waves-page__palette">
                            <legend>{t.palette}</legend>
                            <div className="waves-page__swatches">
                                {colorKeys.map((key) => (
                                    <label className="waves-page__swatch" key={key}>
                                        <input
                                            type="color"
                                            value={colors[key]}
                                            onChange={(event) => {
                                                const value =
                                                    event.currentTarget.value;
                                                changeColor(key, value);
                                            }}
                                        />
                                        {scene.colorLabels[key][lang]}
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                    </section>
                </TabNavigation>
            </div>
        </main>
    );
}
