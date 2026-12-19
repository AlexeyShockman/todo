import { useState } from 'react';
import { Button, Input, Typography, theme } from 'antd';
import { Link } from 'react-router-dom';
import AsciiWaves from '../components/AsciiWaves';
import { useLang } from '../i18n/LangContext';
import './WavesPage.css';

const initialSettings = {
    size: 480, speed: 1, intensity: 1, fontSize: 10, shore: 0.5, slope: 0.8, fps: 30,
    symbols: '.,:~+=ox%#@', paused: false,
};

const initialColors = {
    background: '#030609', ocean: '#126284', shallow: '#32dbc9',
    foam: '#efffff', sand: '#edac69',
};

const sliders = [
    { key: 'size', ru: 'Сторона квадрата', en: 'Square size', min: 200, max: 680, step: 10, unit: 'px' },
    { key: 'speed', ru: 'Скорость', en: 'Speed', min: 0, max: 4, step: 0.05, unit: '×' },
    { key: 'intensity', ru: 'Интенсивность', en: 'Intensity', min: 0, max: 2, step: 0.05, unit: '' },
    { key: 'fontSize', ru: 'Размер символов', en: 'Glyph size', min: 5, max: 48, step: 1, unit: 'px' },
    { key: 'shore', ru: 'Положение берега', en: 'Shore position', min: 0, max: 1, step: 0.01, unit: '' },
    { key: 'slope', ru: 'Наклон берега', en: 'Shore slope', min: -2, max: 2, step: 0.05, unit: '' },
    { key: 'fps', ru: 'Кадры в секунду', en: 'Frames per second', min: 1, max: 60, step: 1, unit: 'fps' },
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
        back: 'К списку дел', title: 'ASCII-волны',
        intro: 'Меняй параметры и сразу смотри, как меняются волны.',
        preview: 'Квадратная анимация ASCII-волн', settings: 'Настройки',
        palette: 'Палитра', symbols: 'Набор символов',
        symbolHint: 'От самых лёгких к самым плотным.',
        pause: 'Пауза', resume: 'Продолжить', reset: 'Сбросить',
    },
    en: {
        back: 'Back to to-do list', title: 'ASCII Waves',
        intro: 'Adjust the controls to see the waves change in real time.',
        preview: 'Square ASCII wave animation', settings: 'Settings',
        palette: 'Palette', symbols: 'Character set',
        symbolHint: 'Order characters from faintest to densest.',
        pause: 'Pause', resume: 'Resume', reset: 'Reset',
    },
};

export default function WavesPage() {
    const { token } = theme.useToken();
    const { lang } = useLang();
    const t = copy[lang];
    const [settings, setSettings] = useState(initialSettings);
    const [colors, setColors] = useState(initialColors);
    const { size, ...waveOptions } = settings;

    function reset() {
        setSettings(initialSettings);
        setColors(initialColors);
    }

    return (
        <main
            className="waves-page"
            style={{ background: token.colorBgLayout, color: token.colorText, accentColor: token.colorPrimary }}
        >
            <div className="waves-page__inner">
                <Link to="/" style={{ color: token.colorLink }}>‹ {t.back}</Link>
                <header className="waves-page__heading">
                    <Typography.Title>{t.title}</Typography.Title>
                    <Typography.Paragraph type="secondary">{t.intro}</Typography.Paragraph>
                </header>

                <div
                    aria-label={t.preview}
                    role="img"
                    className="waves-page__preview"
                    style={{ width: size, backgroundColor: colors.background }}
                >
                    <AsciiWaves
                        {...waveOptions}
                        colors={colors}
                        width="100%"
                        height="100%"
                        style={{ position: 'absolute', inset: 0 }}
                    />
                </div>

                <section
                    className="waves-page__panel"
                    aria-labelledby="waves-settings"
                    style={{ background: token.colorBgContainer, borderColor: token.colorBorderSecondary }}
                >
                    <div className="waves-page__toolbar">
                        <Typography.Title id="waves-settings" level={2}>{t.settings}</Typography.Title>
                        <div className="waves-page__actions">
                            <Button onClick={() => setSettings((current) => ({ ...current, paused: !current.paused }))}>
                                {settings.paused ? t.resume : t.pause}
                            </Button>
                            <Button onClick={reset}>{t.reset}</Button>
                        </div>
                    </div>
                    <div className="waves-page__sliders">
                        {sliders.map(({ key, min, max, step, unit, ...label }) => (
                            <div className="waves-page__slider" key={key}>
                                <label htmlFor={`waves-${key}`}>{label[lang]}</label>
                                <span className="waves-page__value" aria-hidden="true">
                                    {settings[key].toLocaleString(lang)} {unit}
                                </span>
                                <input
                                    id={`waves-${key}`}
                                    type="range"
                                    min={min}
                                    max={max}
                                    step={step}
                                    value={settings[key]}
                                    onChange={(event) => {
                                        const value = event.currentTarget.valueAsNumber;
                                        setSettings((current) => ({ ...current, [key]: value }));
                                    }}
                                />
                            </div>
                        ))}
                    </div>

                    <div className="waves-page__symbols">
                        <label htmlFor="waves-symbols">{t.symbols}</label>
                        <Input
                            id="waves-symbols"
                            aria-describedby="waves-symbol-hint"
                            maxLength={64}
                            value={settings.symbols}
                            onChange={(event) => {
                                const symbols = event.currentTarget.value;
                                setSettings((current) => ({ ...current, symbols }));
                            }}
                        />
                        <Typography.Text id="waves-symbol-hint" type="secondary">{t.symbolHint}</Typography.Text>
                    </div>

                    <fieldset className="waves-page__palette">
                        <legend>{t.palette}</legend>
                        <div className="waves-page__swatches">
                            {colorControls.map(({ key, ...label }) => (
                                <label className="waves-page__swatch" key={key}>
                                    <input
                                        type="color"
                                        value={colors[key]}
                                        onChange={(event) => {
                                            const value = event.currentTarget.value;
                                            setColors((current) => ({ ...current, [key]: value }));
                                        }}
                                    />
                                    {label[lang]}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                </section>
            </div>
        </main>
    );
}
