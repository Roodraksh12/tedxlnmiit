export const navigationOptics = {
  tintColor: '#110e13',
  refraction: 1.4,
  rim: .55,
  reflection: .72,
};

export const navigationTint = .38;

// The main navigation pill: the whole surface bends what is behind it, kept sharp rather than frosted.
export const navigationBarOptics = {
  ...navigationOptics,
  refraction: 1.9,
  bendDepth: 2.6,
  bendCurve: 1.15,
  magnify: .06,
  clearBlur: 0,
  clearBlurEdge: .6,
  dispersion: .18,
};

export const navigationBarTint = .2;
