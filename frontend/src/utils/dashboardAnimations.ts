

export const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
};

export const stagger = {
    hidden: {},
    visible: {
        transition: { staggerChildren: 0.08 }
    }
};

export const aqiGradient = (value: number) => {
    if (value > 150) return "from-red-500/30 to-orange-500/30";
    if (value > 100) return "from-yellow-500/30 to-orange-400/30";
    return "from-green-500/30 to-emerald-400/30";
};
