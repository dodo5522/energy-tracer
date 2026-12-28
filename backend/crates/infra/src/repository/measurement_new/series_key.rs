use std::{
    fmt::{Display, Formatter},
    str::FromStr,
};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub(super) struct SeriesKey {
    pub(super) equipment_id: i64,
    pub(super) system_id: i16,
    pub(super) label_id: i16,
}

impl SeriesKey {
    pub fn new(equipment_id: i64, system_id: i16, label_id: i16) -> Self {
        Self {
            equipment_id,
            system_id,
            label_id,
        }
    }

    fn parse_id<T>(s: &str, prefix: &str) -> Result<T, String>
    where
        T: FromStr,
        T::Err: Display,
    {
        s.strip_prefix(prefix)
            .ok_or_else(|| format!("Invalid key prefix: {prefix}"))?
            .parse::<T>()
            .map_err(|e| e.to_string())
    }
}

impl Display for SeriesKey {
    fn fmt(&self, f: &mut Formatter<'_>) -> std::fmt::Result {
        write!(
            f,
            "EQ={}#SYS={}#LBL={}",
            self.equipment_id, self.system_id, self.label_id
        )
    }
}

impl FromStr for SeriesKey {
    type Err = String;

    fn from_str(s: &str) -> Result<Self, Self::Err> {
        let ids = s.split('#').collect::<Vec<&str>>();
        let [equipment, system, label] = ids.as_slice() else {
            return Err(format!("Invalid series key format: {s}"));
        };
        Ok(Self {
            equipment_id: Self::parse_id(equipment, "EQ=")?,
            system_id: Self::parse_id(system, "SYS=")?,
            label_id: Self::parse_id(label, "LBL=")?,
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_series_key_round_trip() {
        let key = SeriesKey::new(1, 2, 3);
        let s = key.to_string();

        assert_eq!(s, "EQ=1#SYS=2#LBL=3");
        assert_eq!(s.parse::<SeriesKey>().unwrap(), key);
    }

    #[test]
    fn test_invalid_series_keys() {
        let cases = [
            "",
            "123",
            "EQ=1#SYS=2",
            "EQ=1#SYS=2#LBL=3#X=4",
            "EQ=1#LBL=3#SYS=2",
            "EQ=abc#SYS=2#LBL=3",
            "EQ=1#SYS=32768#LBL=3",
        ];

        for case in cases {
            assert!(
                case.parse::<SeriesKey>().is_err(),
                "Case '{case}' should be invalid"
            );
        }
    }
}
