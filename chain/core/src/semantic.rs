//! Presentation of existing Lattice facts. No project state transitions live here.

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CapabilityState {
    Uncommitted,
    Active,
    Settled,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Attention {
    Decision,
    Blocked,
    Review,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ColorRole {
    Canvas,
    Text,
    Route,
    Uncommitted,
    Active,
    Settled,
    Decision,
    Blocked,
    Review,
    Focus,
}

impl CapabilityState {
    pub const fn color_role(self) -> ColorRole {
        match self {
            Self::Uncommitted => ColorRole::Uncommitted,
            Self::Active => ColorRole::Active,
            Self::Settled => ColorRole::Settled,
        }
    }
}
impl Attention {
    pub const fn color_role(self) -> ColorRole {
        match self {
            Self::Decision => ColorRole::Decision,
            Self::Blocked => ColorRole::Blocked,
            Self::Review => ColorRole::Review,
        }
    }
}

/// The proposed cross-project semantic palette, shared by both adapters.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Rgba8(pub u8, pub u8, pub u8, pub u8);

/// Named palettes for the same semantic roles. Roles never change meaning
/// between themes; only their colours do.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum Theme {
    /// Dark slate canvas used by the Phase 2-5 Figma studies.
    #[default]
    Slate,
    /// Transit-map palette on a warm grey void (#C9C8C0), taken from the
    /// SEPTA Metro map: line colours used at their printed tones (owner
    /// choice: exact tones over a 3:1 contrast floor; black outlines and
    /// thick strokes carry legibility). Roles without a SEPTA line colour
    /// are extrapolated from the map's own neutrals.
    Transit,
}

impl ColorRole {
    /// The default (Slate) palette.
    pub const fn rgba(self) -> Rgba8 {
        self.rgba_in(Theme::Slate)
    }
    pub const fn rgba_in(self, theme: Theme) -> Rgba8 {
        let (r, g, b) = match theme {
            Theme::Slate => match self {
                Self::Canvas => (0x26, 0x26, 0x29),
                Self::Text => (0xf1, 0xf2, 0xf4),
                Self::Route => (0x90, 0x95, 0x9e),
                Self::Uncommitted => (0xb7, 0xbb, 0xc5),
                Self::Active => (0x79, 0xb9, 0xff),
                Self::Settled => (0x6d, 0xd9, 0xa4),
                Self::Decision => (0xff, 0xd0, 0x74),
                Self::Blocked => (0xff, 0x8b, 0x89),
                Self::Review => (0xc9, 0xac, 0xff),
                Self::Focus => (0xff, 0xff, 0xff),
            },
            Theme::Transit => match self {
                Self::Canvas => (0xc9, 0xc8, 0xc0),      // owner's void
                Self::Text => (0x18, 0x18, 0x18),        // map ink
                Self::Route => (0x3c, 0x60, 0x84),       // regional-rail slate
                Self::Uncommitted => (0x78, 0x78, 0x78), // map mid grey (extrapolated)
                Self::Active => (0x30, 0x6c, 0xb4),      // L line blue
                Self::Settled => (0x60, 0x9c, 0x3c),     // T line green
                Self::Decision => (0xf0, 0xd8, 0x00),    // G line yellow
                Self::Blocked => (0xc0, 0x18, 0x3c),     // PATCO red
                Self::Review => (0x60, 0x30, 0x90),      // M line purple
                Self::Focus => (0xd8, 0x60, 0x24),       // B line orange
            },
        };
        Rgba8(r, g, b, 255)
    }
}

/// Attention, focus and suspension are independent of the stored capability state.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Status {
    pub state: CapabilityState,
    pub decision: bool,
    pub blocked: bool,
    pub review: bool,
    pub focused: bool,
    pub paused: bool,
}

impl Status {
    pub fn primary_attention(self) -> Option<Attention> {
        if self.blocked {
            Some(Attention::Blocked)
        } else if self.decision {
            Some(Attention::Decision)
        } else if self.review {
            Some(Attention::Review)
        } else {
            None
        }
    }
}
