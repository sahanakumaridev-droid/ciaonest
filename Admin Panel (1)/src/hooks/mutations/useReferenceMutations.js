import { useMutation, useQueryClient } from '@tanstack/react-query';
import citiesService from '../../api/services/cities.service.js';
import areasService from '../../api/services/areas.service.js';
import universitiesService from '../../api/services/universities.service.js';
import homeTestimonialsService from '../../api/services/home-testimonials.service.js';
import queryKeys from '../../lib/queryKeys.js';

export function useCreateCity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => citiesService.createCity(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cities.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.universities.all });
    },
  });
}

export function useUpdateCity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => citiesService.updateCity(id, payload),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cities.all });
      if (vars.id) queryClient.invalidateQueries({ queryKey: queryKeys.cities.detail(vars.id) });
    },
  });
}

export function useDeleteCity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => citiesService.deleteCity(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cities.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.areas.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.universities.all });
    },
  });
}

export function useUploadCityThumbnail() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }) => citiesService.uploadCityThumbnail(id, file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.cities.all }),
  });
}

export function useCreateArea() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => areasService.createArea(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.areas.all }),
  });
}

export function useUpdateArea() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => areasService.updateArea(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.areas.all }),
  });
}

export function useDeleteArea() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => areasService.deleteArea(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.areas.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.universities.all });
    },
  });
}

export function useUploadAreaThumbnail() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }) => areasService.uploadAreaThumbnail(id, file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.areas.all }),
  });
}

export function useCreateUniversity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => universitiesService.createUniversity(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.universities.all }),
  });
}

export function useUpdateUniversity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => universitiesService.updateUniversity(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.universities.all }),
  });
}

export function useDeleteUniversity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => universitiesService.deleteUniversity(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.universities.all }),
  });
}

export function useUploadUniversityLogo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file, applyAccent }) =>
      universitiesService.uploadUniversityLogo(id, file, { applyAccent }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.universities.all }),
  });
}

export function useUploadUniversityThumbnail() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }) => universitiesService.uploadUniversityThumbnail(id, file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.universities.all }),
  });
}

export function useDetectUniversityAccent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => universitiesService.detectUniversityAccent(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.universities.all }),
  });
}

export function useCreateHomeTestimonial() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => homeTestimonialsService.createHomeTestimonial(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.homeTestimonials.all }),
  });
}

export function useUpdateHomeTestimonial() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => homeTestimonialsService.updateHomeTestimonial(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.homeTestimonials.all }),
  });
}

export function useDeleteHomeTestimonial() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => homeTestimonialsService.deleteHomeTestimonial(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.homeTestimonials.all }),
  });
}

export function useUploadHomeTestimonialAvatar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }) => homeTestimonialsService.uploadHomeTestimonialAvatar(id, file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.homeTestimonials.all }),
  });
}
