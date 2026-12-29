import { lazy, Suspense, useState } from 'react';
import { Button, Input, Typography, theme } from 'antd';
import { Link } from 'react-router-dom';
import Scene from '../components/Scene';
import AsciiWaves from '../components/AsciiWaves';
import { maleniaColors, maleniaSymbols } from '../components/malenia/defaults';
import { useLang } from '../i18n/LangContext';
import './WavesPage.css';

const AsciiMalenia = lazy(() => import('../components/AsciiMalenia'));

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

const colorControls = [
    { key: 'background', ru: 'Фон', en: 'Background' },
    { key: 'ocean', ru: 'Глубина', en: 'Deep water' },
    { key: 'shallow', ru: 'Мелководье', en: 'Shallow water' },
    { key: 'foam', ru: 'Пена', en: 'Foam' },
    { key: 'sand', ru: 'Песок', en: 'Sand' },
] as const;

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
    const names = ['Wave', 'Moon', 'Embers', 'Beacon', 'Malenia', 'Malenia 2'] as const;
    const labels = lang === 'ru' ? ['Wave', 'Луна', 'Костёр', 'Маяк', 'Маления', 'Маления 2'] : names;
    const [index, select] = useState(0);
    const scene = names[index];
    const isMalenia = scene === 'Malenia' || scene === 'Malenia 2';
    const defaults = [
        initialColors,
        {
            background: '#080c1b',
            ocean: '#475479',
            shallow: '#9bb3de',
            foam: '#fff6e1',
            sand: '#ff9355',
        },
        {
            background: '#100e19',
            ocean: '#453548',
            shallow: '#ac97ac',
            foam: '#fff1b8',
            sand: '#ff672f',
        },
        {
            background: '#050e21',
            ocean: '#23446a',
            shallow: '#60adbf',
            foam: '#fff6cd',
            sand: '#ffa35b',
        },
        maleniaColors,
        maleniaColors,
    ];
    const defaultSettings = (i: number) => i === 4 || i === 5
        ? { ...initialSettings, fontSize: 3, symbols: maleniaSymbols }
        : { ...initialSettings };
    const [profiles, update] = useState(
        defaults.map((colors, i) => ({ settings: defaultSettings(i), colors })),
    );
    const { settings, colors } = profiles[index];
    function change(patch: Partial<(typeof profiles)[number]>) {
        update((all) =>
            all.map((p, i) => (i === index ? { ...p, ...patch } : p)),
        );
    }
    const intensity =
        lang === 'ru'
            ? ['', 'Высота прыжков', 'Высота пламени', 'Высота волн', 'Сила ветра', 'Сила ветра']
            : ['', 'Jump height', 'Flame height', 'Wave height', 'Wind strength', 'Wind strength'];
    const palette =
        lang === 'ru'
            ? ['Фон', 'Тени', 'Полутона', 'Свет', 'Акцент']
            : ['Background', 'Shadow', 'Midtone', 'Light', 'Accent'];
    const maleniaPalette = lang === 'ru'
        ? ['Фон', 'Тени брони', 'Сталь', 'Блики', 'Плащ и лепестки']
        : ['Background', 'Armour shadows', 'Steel', 'Highlights', 'Cape and petals'];
    const { size, ...waveOptions } = settings;

    function reset() {
        change({ settings: defaultSettings(index), colors: defaults[index] });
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
                    <div
                        className="waves-page__actions"
                        style={{ justifyContent: 'center' }}
                    >
                        {labels.map((label, i) => (
                            <Button
                                key={label}
                                aria-pressed={index === i}
                                type={index === i ? 'primary' : 'default'}
                                onClick={() => select(i)}
                            >
                                {label}
                            </Button>
                        ))}
                    </div>
                </header>

                <div
                    aria-label={labels[index]}
                    role="img"
                    className="waves-page__preview"
                    style={{ width: size, backgroundColor: colors.background }}
                >
                    {scene === 'Wave' ? (
                        <AsciiWaves
                            {...waveOptions}
                            colors={colors}
                            width="100%"
                            height="100%"
                            style={{ position: 'absolute', inset: 0 }}
                        />
                    ) : isMalenia ? (
                        <Suspense fallback={null}>
                            <AsciiMalenia key={scene} {...waveOptions} colors={colors} variant={scene === 'Malenia 2' ? 2 : 1} />
                        </Suspense>
                    ) : (
                        <Scene name={scene} {...waveOptions} colors={colors} />
                    )}
                </div>

                {isMalenia && (
                    <Typography.Paragraph style={{ textAlign: 'center', marginTop: 8, marginBottom: 0 }} type="secondary">
                        {lang === 'ru' ? 'Вдохновение: ' : 'Inspired by: '}
                        <a href="https://www.instagram.com/reel/DgQSV2bz4Xj/" target="_blank" rel="noopener noreferrer">@dwcminh.ascii</a>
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
                                onClick={() =>
                                    change({
                                        settings: {
                                            ...settings,
                                            paused: !settings.paused,
                                        },
                                    })
                                }
                            >
                                {settings.paused ? t.resume : t.pause}
                            </Button>
                            <Button onClick={reset}>{t.reset}</Button>
                        </div>
                    </div>
                    <div className="waves-page__sliders">
                        {sliders
                            .filter(
                                ({ key }) =>
                                    !index || (isMalenia
                                        ? !['shore', 'slope'].includes(key)
                                        : !['shore', 'slope', 'fontSize'].includes(key)),
                            )
                            .map(({ key, min, max, step, unit, ...label }) => (
                                <div className="waves-page__slider" key={key}>
                                    <label htmlFor={`waves-${key}`}>
                                        {index && key === 'intensity'
                                            ? intensity[index]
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
                                        min={isMalenia && key === 'fontSize' ? 2 : min}
                                        max={isMalenia && key === 'fontSize' ? 14 : max}
                                        step={step}
                                        value={settings[key]}
                                        onChange={(event) => {
                                            const value =
                                                event.currentTarget
                                                    .valueAsNumber;
                                            change({
                                                settings: {
                                                    ...settings,
                                                    [key]: value,
                                                },
                                            });
                                        }}
                                    />
                                </div>
                            ))}
                    </div>

                    {(!index || isMalenia) && (
                        <div className="waves-page__symbols">
                            <label htmlFor="waves-symbols">{t.symbols}</label>
                            <Input
                                id="waves-symbols"
                                aria-describedby="waves-symbol-hint"
                                maxLength={64}
                                value={settings.symbols}
                                onChange={(event) => {
                                    const symbols = event.currentTarget.value;
                                    change({
                                        settings: { ...settings, symbols },
                                    });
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
                            {colorControls.map(({ key, ...label }, i) => (
                                <label className="waves-page__swatch" key={key}>
                                    <input
                                        type="color"
                                        value={colors[key]}
                                        onChange={(event) => {
                                            const value =
                                                event.currentTarget.value;
                                            change({
                                                colors: {
                                                    ...colors,
                                                    [key]: value,
                                                },
                                            });
                                        }}
                                    />
                                    {isMalenia ? maleniaPalette[i] : index ? palette[i] : label[lang]}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                </section>
            </div>
        </main>
    );
}
