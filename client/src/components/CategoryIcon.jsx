import React from 'react';
import {
  SchoolRounded,
  LocalHospitalRounded,
  RouterRounded,
  ForestRounded,
  TerrainRounded,
  AssessmentRounded
} from '@mui/icons-material';

const ICON_MAP = {
  School: SchoolRounded,
  LocalHospital: LocalHospitalRounded,
  Router: RouterRounded,
  Forest: ForestRounded,
  Terrain: TerrainRounded
};

export default function CategoryIcon({ name, sx = {}, fontSize = 'medium' }) {
  const IconComponent = ICON_MAP[name] || AssessmentRounded;
  return <IconComponent fontSize={fontSize} sx={sx} />;
}
