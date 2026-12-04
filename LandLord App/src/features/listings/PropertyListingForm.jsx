import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, Check, Home, Image, DollarSign, BedDouble, Loader2, MapPin, Plus, X } from 'lucide-react';
import PropertyLocationPicker from '../../components/listings/PropertyLocationPicker';
import AddressAutocomplete from '../../components/listings/AddressAutocomplete';
import AddAreaDrawer from '../../components/reference/AddAreaDrawer';
import AddUniversityDrawer from '../../components/reference/AddUniversityDrawer';
import { cn } from '../../lib/utils';
import { FormField, inputClassName, textareaClassName } from '../../components/forms/FormField';
import SearchableMultiSelect from '../../components/forms/SearchableMultiSelect';
import RichTextEditor from '../../components/forms/RichTextEditor';
import PropertyMediaUpload from '../../components/listings/PropertyMediaUpload';
import AiListingOrganizer from './AiListingOrganizer';
import {
  listingFormSchema,
  listingFormDefaults,
  listingStepFields,
} from '../../lib/validation/listingForm.schema';
import {
  propertyToFormValues,
  toCreatePropertyPayload,
  toUpdatePropertyPayload,
} from '../../lib/mappers/property.mapper';
import {
  useCreateProperty,
  useSubmitProperty,
  useUpdateProperty,
  useUploadPropertyMedia,
  useUploadPropertyVideo,
} from '../../hooks/mutations/usePropertyMutations';
import { usePropertyDetail } from '../../hooks/queries/useProperties';
import { useCities } from '../../hooks/queries/useCities';
import { useAreas, useCityId } from '../../hooks/queries/useAreas';
import { useUniversities } from '../../hooks/queries/useUniversities';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import ErrorTraits from '../../lib/traits/error.traits';
import {
  PRESET_FACILITY_LABELS,
  getFacilityIcon,
  isPresetFacility,
  resolvePresetFacilityLabel,
} from '../../lib/facilities';

const STEPS = [
  { id: 1, label: 'Basics', icon: Home },
  { id: 2, label: 'Location', icon: MapPin },
  { id: 3, label: 'Pricing & rooms', icon: DollarSign },
  { id: 4, label: 'Facilities', icon: BedDouble },
  { id: 5, label: 'Media', icon: Image },
];
const TYPES = ['Hostel', 'Shared Room', 'Private Room', 'Apartment', 'Portion'];
const GENDERS = ['Male', 'Female', 'Mixed'];
const MAX_FACILITIES = 35;

/**
 * @param {{ mode?: 'create'|'edit' }} props
 */
export default function PropertyListingForm({ mode = 'create' }) {
  const navigate = useNavigate();
  const { id: routeId } = useParams();
  const isEdit = mode === 'edit' && Boolean(routeId);
  const propertyId = isEdit ? routeId : null;
  const [savedPropertyId, setSavedPropertyId] = useState(propertyId);

  const detailId = savedPropertyId ?? propertyId;
  const { data: property, isLoading: loadingProperty, refetch } = usePropertyDetail(detailId, {
    enabled: Boolean(detailId),
  });

  const createMutation = useCreateProperty();
  const updateMutation = useUpdateProperty();
  const submitMutation = useSubmitProperty();
  const uploadMutation = useUploadPropertyMedia();
  const uploadVideoMutation = useUploadPropertyVideo();

  const [step, setStep] = useState(1);
  const [pendingFiles, setPendingFiles] = useState([]);
  const [pendingVideos, setPendingVideos] = useState([]);
  const [mediaError, setMediaError] = useState('');
  const [areaDrawerOpen, setAreaDrawerOpen] = useState(false);
  const [universityDrawerOpen, setUniversityDrawerOpen] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    trigger,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(listingFormSchema),
    defaultValues: listingFormDefaults,
    mode: 'onChange',
  });

  const facilities = watch('facilities');
  const [customFacilityInput, setCustomFacilityInput] = useState('');
  const selectedCity = watch('city');
  const selectedArea = watch('area');
  const selectedUniversityIds = watch('universityId') ?? [];
  const { onChange: onCityChange, ...cityField } = register('city');
  const { onChange: onAreaChange, ...areaField } = register('area');

  const { data: cities = [], isLoading: citiesLoading, isError: citiesError } = useCities();
  const cityId = useCityId(selectedCity, cities);
  const { data: areas = [], isLoading: areasLoading, isError: areasError } = useAreas(cityId);
  const {
    data: universities = [],
    isLoading: universitiesLoading,
    isError: universitiesError,
  } = useUniversities(cityId);

  const areaOptions = useMemo(() => {
    if (!selectedArea || areas.some((a) => a.name === selectedArea)) return areas;
    return [{ id: `legacy-${selectedArea}`, name: selectedArea }, ...areas];
  }, [areas, selectedArea]);

  const universityOptions = useMemo(() => {
    const selected = Array.isArray(selectedUniversityIds) ? selectedUniversityIds : [];
    const missing = selected.filter(
      (id) => !universities.some((u) => String(u.id) === String(id)),
    );
    if (!missing.length) return universities;

    const legacyLinks = property?._raw?.universities ?? [];
    const legacyExtras = missing.map((id) => {
      const fromApi = legacyLinks.find((u) => String(u.id) === String(id));
      return {
        id: Number(id),
        name: fromApi?.name ?? property?._raw?.nearestUniversity ?? `University #${id}`,
        shortName: fromApi?.shortName ?? null,
      };
    });
    return [...legacyExtras, ...universities];
  }, [universities, selectedUniversityIds, property]);

  const universitySelectOptions = useMemo(
    () =>
      universityOptions.map((uni) => ({
        value: String(uni.id),
        label: uni.shortName ? `${uni.name} (${uni.shortName})` : uni.name,
      })),
    [universityOptions],
  );

  useEffect(() => {
    if (!cities.length || selectedCity) return;
    setValue('city', cities[0].name);
  }, [cities, selectedCity, setValue]);

  useEffect(() => {
    if (isEdit && property) {
      const values = propertyToFormValues(property);
      if (values) reset(values);
      setSavedPropertyId(String(property.id));
    }
  }, [isEdit, property, reset]);

  const effectiveId = savedPropertyId ?? propertyId;
  const media = property?.media ?? [];
  const imageCount = useMemo(
    () => media.filter((m) => m.type === 'IMAGE' || !m.type).length + pendingFiles.length,
    [media, pendingFiles.length],
  );
  const canSubmitForReview = !isEdit || ['DRAFT', 'PENDING', 'REJECTED'].includes(property?.statusRaw ?? 'DRAFT');

  const uploadPendingFiles = async (id) => {
    const hasFiles = pendingFiles.length > 0;
    const hasVideos = pendingVideos.length > 0;

    if (hasFiles) {
      await uploadMutation.mutateAsync({ id, files: pendingFiles });
      setPendingFiles([]);
    }
    if (hasVideos) {
      await uploadVideoMutation.mutateAsync({ id, files: pendingVideos });
      setPendingVideos([]);
    }
    if ((hasFiles || hasVideos) && isEdit) refetch();
  };

  const validateStep = async (stepId) => {
    const fields = listingStepFields[stepId];
    if (!fields?.length) return true;
    return trigger(fields);
  };

  const goNext = async () => {
    const ok = await validateStep(step);
    if (!ok) return;
    if (step === 4 && !isEdit && !effectiveId) {
      try {
        const payload = toCreatePropertyPayload(watch(), universities);
        const created = await createMutation.mutateAsync(payload);
        setSavedPropertyId(String(created.id));
        toast.success('Draft saved — you can now upload photos');
      } catch (error) {
        toast.error(ErrorTraits.normalize(error).message);
        return;
      }
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const persistListing = async (formData, { submitForReview }) => {
    setMediaError('');
    if (submitForReview && imageCount < 1) {
      setMediaError('Add at least one property photo');
      setStep(5);
      return;
    }

    try {
      let id = effectiveId;

      if (isEdit && id) {
        await updateMutation.mutateAsync({
          id,
          payload: toUpdatePropertyPayload(formData, universities),
        });
      } else if (!id) {
        const created = await createMutation.mutateAsync(toCreatePropertyPayload(formData, universities));
        id = String(created.id);
        setSavedPropertyId(id);
      } else {
        await updateMutation.mutateAsync({
          id,
          payload: toUpdatePropertyPayload(formData, universities),
        });
      }

      await uploadPendingFiles(id);

      if (submitForReview) {
        await submitMutation.mutateAsync(id);
        toast.success('Listing submitted for review');
        navigate('/listings/pending');
      } else {
        toast.success(isEdit ? 'Listing updated' : 'Draft saved');
        navigate(isEdit ? `/listings/${id}/edit` : '/listings/draft');
      }
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    }
  };

  const onSaveDraft = useThrottledSubmit(
    handleSubmit((data) => persistListing(data, { submitForReview: false })),
    500,
  );

  const onSubmitReview = useThrottledSubmit(
    handleSubmit(async (data) => {
      const stepOk = await validateStep(5);
      if (!stepOk) return;
      await persistListing(data, { submitForReview: true });
    }),
    500,
  );

  const toggleFacility = (label) => {
    const canonical = resolvePresetFacilityLabel(label);
    const isSelected = facilities.some(
      (f) => resolvePresetFacilityLabel(f) === canonical || f === label,
    );
    const next = isSelected
      ? facilities.filter((f) => resolvePresetFacilityLabel(f) !== canonical && f !== label)
      : [...facilities.filter((f) => resolvePresetFacilityLabel(f) !== canonical), canonical];
    setValue('facilities', next, { shouldValidate: true });
  };

  const addCustomFacility = () => {
    const label = customFacilityInput.trim().replace(/\s+/g, ' ');
    if (!label) return;

    const preset = PRESET_FACILITY_LABELS.find((f) => f.toLowerCase() === label.toLowerCase());
    if (preset) {
      if (!facilities.includes(preset)) {
        setValue('facilities', [...facilities, preset], { shouldValidate: true });
      }
      setCustomFacilityInput('');
      return;
    }

    if (facilities.some((f) => f.toLowerCase() === label.toLowerCase())) {
      setCustomFacilityInput('');
      return;
    }

    if (facilities.length >= MAX_FACILITIES) {
      toast.error(`You can add up to ${MAX_FACILITIES} facilities.`);
      return;
    }

    setValue('facilities', [...facilities, label], { shouldValidate: true });
    setCustomFacilityInput('');
  };

  if (isEdit && loadingProperty) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin text-[var(--muted-foreground)]" />
      </div>
    );
  }

  if (isEdit && !property) {
    return (
      <div className="text-center py-16">
        <p className="text-[var(--muted-foreground)]">Listing not found.</p>
        <button type="button" onClick={() => navigate('/listings')} className="mt-4 text-sm font-bold text-theme-500">
          Back to listings
        </button>
      </div>
    );
  }

  const busy = isSubmitting || createMutation.isPending || updateMutation.isPending || submitMutation.isPending;

  return (
    <div className="animate-fade-in space-y-5 max-w-3xl lg:max-w-5xl mx-auto w-full px-1 sm:px-0">
      <div>
        <button
          type="button"
          onClick={() => navigate('/listings')}
          className="flex items-center gap-1.5 text-xs font-semibold text-[var(--muted-foreground)] hover:text-theme-500 mb-2 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to listings
        </button>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)]">
          {isEdit ? `Edit: ${property?.title ?? 'Listing'}` : 'Create Listing'}
        </h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-0.5">
          {isEdit ? 'Update your property details and photos.' : 'Add a new property for student accommodation. You can paste raw notes and let AI organize them first.'}
        </p>
      </div>

      {!isEdit && (
        <AiListingOrganizer
          onApply={(organized) => {
            if (organized.title) setValue('title', organized.title, { shouldValidate: true });
            if (organized.description) setValue('description', organized.description, { shouldValidate: true });
            if (organized.type) setValue('type', organized.type, { shouldValidate: true });
            if (organized.gender) setValue('gender', organized.gender, { shouldValidate: true });
            if (organized.rent != null) setValue('rent', String(organized.rent), { shouldValidate: true });
            if (organized.deposit != null) setValue('deposit', String(organized.deposit), { shouldValidate: true });
            if (organized.totalRooms != null) setValue('totalRooms', String(organized.totalRooms), { shouldValidate: true });
            if (organized.availableRooms != null) setValue('availableRooms', String(organized.availableRooms), { shouldValidate: true });
            if (organized.city && cities.some((c) => c.name === organized.city)) {
              setValue('city', organized.city, { shouldValidate: true });
            }
            if (organized.area) setValue('area', organized.area, { shouldValidate: true });
            if (organized.address) setValue('address', organized.address, { shouldValidate: true });
            if (organized.facilities?.length) {
              setValue('facilities', organized.facilities, { shouldValidate: true });
            }
            if (organized.rules?.length && organized.description) {
              const extra = organized.rules.map((r) => `<p>${r}</p>`).join('');
              if (!String(organized.description).includes(organized.rules[0])) {
                setValue('description', `${organized.description}${extra}`, { shouldValidate: true });
              }
            }
            setStep(1);
          }}
        />
      )}

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-3 sm:p-4 overflow-x-auto">
        <nav
          aria-label="Listing steps"
          className="flex items-stretch gap-1 sm:gap-2 min-w-max lg:min-w-0 lg:w-full lg:justify-between"
        >
          {STEPS.map(({ id, label, icon: Icon }, i) => (
            <div key={id} className="flex items-center gap-1 sm:gap-2 lg:flex-1 lg:justify-center min-w-0">
              <button
                type="button"
                onClick={() => setStep(id)}
                className={cn(
                  'flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2 px-2 sm:px-3 py-2.5 sm:py-2 min-h-[52px] sm:min-h-0 rounded-xl text-[10px] sm:text-xs font-bold transition-colors whitespace-nowrap min-w-[3.25rem] sm:min-w-0',
                  step === id
                    ? 'bg-theme-500/12 text-theme-500 ring-1 ring-theme-500/25'
                    : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)]',
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="hidden md:inline">{label}</span>
                <span className="md:hidden max-w-[4.5rem] truncate text-center leading-tight">
                  {label.split(' ')[0]}
                </span>
              </button>
              {i < STEPS.length - 1 && (
                <div className="hidden lg:block w-4 xl:w-8 h-px bg-[var(--border)] shrink-0" aria-hidden />
              )}
            </div>
          ))}
        </nav>
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="h-[3px] bg-theme-500" />
        <div className="p-5 sm:p-6 space-y-4">
          {step === 1 && (
            <>
              <FormField label="Property title" required error={errors.title?.message}>
                <input
                  {...register('title')}
                  className={inputClassName(!!errors.title)}
                  placeholder="e.g. Shared Room near FAST Islamabad"
                />
              </FormField>
              <FormField label="Description" required error={errors.description?.message}>
                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <RichTextEditor
                      value={field.value}
                      onChange={field.onChange}
                      error={!!errors.description}
                      placeholder="Describe rooms, facilities, house rules, and what makes your place ideal for students…"
                    />
                  )}
                />
              </FormField>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="City" required error={errors.city?.message}>
                  <div className="relative">
                    <select
                      {...cityField}
                      onChange={(e) => {
                        onCityChange(e);
                        setValue('area', '');
                        setValue('universityId', [], { shouldValidate: true });
                      }}
                      disabled={citiesLoading}
                      className={cn(
                        inputClassName(!!errors.city),
                        'appearance-none pr-8',
                        !citiesLoading && cities.length === 0 && 'text-[var(--muted-foreground)]',
                      )}
                    >
                      <option value="" disabled>
                        {citiesLoading ? 'Loading cities…' : 'Select city'}
                      </option>
                      {cities.map((city) => (
                        <option key={city.id} value={city.name}>
                          {city.name}
                        </option>
                      ))}
                    </select>
                    {citiesLoading && (
                      <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-[var(--muted-foreground)] pointer-events-none" />
                    )}
                  </div>
                  {citiesError && (
                    <p className="text-xs text-destructive mt-1">Could not load cities. Refresh and try again.</p>
                  )}
                </FormField>
                <FormField label="Area" required error={errors.area?.message}>
                  <div className="flex items-start gap-2">
                    <div className="relative flex-1 min-w-0">
                      <select
                        {...areaField}
                        onChange={(e) => {
                          onAreaChange(e);
                        }}
                        disabled={!selectedCity || areasLoading || areasError}
                        className={cn(
                          inputClassName(!!errors.area),
                          'appearance-none pr-8',
                          (!selectedCity || areasLoading) && 'text-[var(--muted-foreground)]',
                        )}
                      >
                        <option value="" disabled>
                          {!selectedCity
                            ? 'Select city first'
                            : areasLoading
                              ? 'Loading areas…'
                              : areaOptions.length === 0
                                ? 'No areas for this city'
                                : 'Select area'}
                        </option>
                        {areaOptions.map((area) => (
                          <option key={area.id} value={area.name}>
                            {area.name}
                          </option>
                        ))}
                      </select>
                      {areasLoading && selectedCity && (
                        <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-[var(--muted-foreground)] pointer-events-none" />
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setAreaDrawerOpen(true)}
                      disabled={!selectedCity || !cityId}
                      title={selectedCity ? 'Add new area' : 'Select a city first'}
                      className="h-10 w-10 flex-shrink-0 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-theme-500 hover:border-theme-500/40 hover:bg-theme-500/5 transition-colors disabled:opacity-40 disabled:pointer-events-none inline-flex items-center justify-center"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  {areasError && selectedCity && (
                    <p className="text-xs text-destructive mt-1">Could not load areas. Refresh and try again.</p>
                  )}
                  {selectedCity && !areasLoading && !areasError && areas.length === 0 && (
                    <p className="text-xs text-[var(--muted-foreground)] mt-1">
                      No areas yet for this city. Use the + button to add one.
                    </p>
                  )}
                </FormField>
              </div>
              <FormField label="Nearby universities" required error={errors.universityId?.message}>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <div className="relative flex-1 min-w-0">
                      <SearchableMultiSelect
                        options={universitySelectOptions}
                        value={selectedUniversityIds}
                        onChange={(ids) => setValue('universityId', ids, { shouldValidate: true })}
                        placeholder={
                          !selectedCity
                            ? 'Select city first'
                            : universitiesLoading
                              ? 'Loading universities…'
                              : 'Search universities…'
                        }
                        isDisabled={!selectedCity}
                        isLoading={universitiesLoading}
                        hasError={Boolean(errors.universityId)}
                        noOptionsMessage={
                          !selectedCity
                            ? 'Select a city first'
                            : 'No universities for this city'
                        }
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setUniversityDrawerOpen(true)}
                      disabled={!selectedCity || !cityId}
                      title={selectedCity ? 'Add new university' : 'Select a city first'}
                      className="h-10 w-10 flex-shrink-0 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-theme-500 hover:border-theme-500/40 hover:bg-theme-500/5 transition-colors disabled:opacity-40 disabled:pointer-events-none inline-flex items-center justify-center"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  {universitiesError && selectedCity && (
                    <p className="text-xs text-destructive">Could not load universities. Refresh and try again.</p>
                  )}
                  {selectedCity && !universitiesLoading && universityOptions.length > 0 && (
                    <p className="text-xs text-[var(--muted-foreground)]">
                      Select every university this property is convenient for.
                    </p>
                  )}
                  {selectedCity && !universitiesLoading && !universitiesError && universityOptions.length === 0 && (
                    <p className="text-xs text-[var(--muted-foreground)]">
                      No universities yet for this city. Use the + button to add one.
                    </p>
                  )}
                </div>
              </FormField>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Property type" required error={errors.type?.message}>
                  <select {...register('type')} className={inputClassName(!!errors.type)}>
                    {TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Gender" required error={errors.gender?.message}>
                  <select {...register('gender')} className={inputClassName(!!errors.gender)}>
                    {GENDERS.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </FormField>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <FormField
                label="Building address"
                required
                error={errors.address?.message}
                hint="Start typing and pick a suggestion — the map pin updates automatically. You can still drag the pin to fine-tune."
              >
                <Controller
                  name="address"
                  control={control}
                  render={({ field }) => (
                    <AddressAutocomplete
                      value={field.value}
                      onChange={field.onChange}
                      hasError={!!errors.address}
                      onSelect={({ latitude, longitude }) => {
                        setValue('latitude', latitude, { shouldValidate: true });
                        setValue('longitude', longitude, { shouldValidate: true });
                      }}
                    />
                  )}
                />
              </FormField>
              <FormField
                label="Map location"
                required
                error={errors.latitude?.message ?? errors.longitude?.message}
                hint="Pick an address above or click/drag the pin on the map to adjust."
              >
                <Controller
                  name="latitude"
                  control={control}
                  render={({ field: latField }) => (
                    <Controller
                      name="longitude"
                      control={control}
                      render={({ field: lngField }) => (
                        <PropertyLocationPicker
                          latitude={latField.value}
                          longitude={lngField.value}
                          city={watch('city')}
                          onLocationChange={({ latitude, longitude }) => {
                            latField.onChange(latitude);
                            lngField.onChange(longitude);
                          }}
                          error={errors.latitude?.message ?? errors.longitude?.message}
                        />
                      )}
                    />
                  )}
                />
              </FormField>
            </>
          )}

          {step === 3 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Monthly rent (PKR)" required error={errors.rent?.message}>
                  <input type="number" {...register('rent')} className={inputClassName(!!errors.rent)} placeholder="15000" />
                </FormField>
                <FormField label="Security deposit (PKR)" error={errors.deposit?.message}>
                  <input type="number" {...register('deposit')} className={inputClassName(!!errors.deposit)} placeholder="10000" />
                </FormField>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Total rooms" required error={errors.totalRooms?.message}>
                  <input type="number" {...register('totalRooms')} className={inputClassName(!!errors.totalRooms)} />
                </FormField>
                <FormField label="Available rooms" required error={errors.availableRooms?.message}>
                  <input type="number" {...register('availableRooms')} className={inputClassName(!!errors.availableRooms)} />
                </FormField>
              </div>
            </>
          )}

          {step === 4 && (
            <Controller
              name="facilities"
              control={control}
              render={() => {
                const customSelected = facilities.filter((f) => !isPresetFacility(f));
                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                      {PRESET_FACILITY_LABELS.map((label) => {
                        const Icon = getFacilityIcon(label);
                        const selected = facilities.some(
                          (f) => resolvePresetFacilityLabel(f) === label || f === label,
                        );
                        return (
                          <button
                            key={label}
                            type="button"
                            onClick={() => toggleFacility(label)}
                            className={cn(
                              'inline-flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold border transition-colors text-left',
                              selected
                                ? 'bg-theme-500/10 border-theme-500/30 text-theme-500'
                                : 'border-[var(--border)] text-[var(--muted-foreground)] hover:border-theme-500/30',
                            )}
                          >
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span className="min-w-0 leading-snug">{label}</span>
                            {selected && <Check className="w-3 h-3 shrink-0 ml-auto" />}
                          </button>
                        );
                      })}
                      {customSelected.map((f) => {
                        const Icon = getFacilityIcon(f);
                        return (
                          <button
                            key={f}
                            type="button"
                            onClick={() => toggleFacility(f)}
                            className="inline-flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold border bg-theme-500/10 border-theme-500/30 text-theme-500 transition-colors text-left"
                          >
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span className="min-w-0 leading-snug">{f}</span>
                            <X className="w-3 h-3 shrink-0 ml-auto opacity-70" aria-hidden />
                          </button>
                        );
                      })}
                    </div>
                    <FormField
                      label="Add your own"
                      hint="Only use this for facilities not listed above. Type a name and press Enter."
                    >
                      <input
                        type="text"
                        value={customFacilityInput}
                        onChange={(e) => setCustomFacilityInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addCustomFacility();
                          }
                        }}
                        maxLength={50}
                        placeholder="e.g. Swimming pool"
                        className={inputClassName(false)}
                      />
                    </FormField>
                  </div>
                );
              }}
            />
          )}

          {step === 5 && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[var(--border)] bg-gradient-to-br from-theme-500/8 via-transparent to-transparent p-5 sm:p-6">
                <h2 className="text-lg sm:text-xl font-bold text-[var(--foreground)]">
                  Upload your listing
                </h2>
                <p className="mt-2 text-sm text-[var(--muted-foreground)] leading-relaxed max-w-2xl">
                  Clear photos help students trust your listing. Add at least one well-lit photo of rooms, bathrooms, and common areas.
                </p>
                <ul className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-[var(--muted-foreground)]">
                  <li className="rounded-lg bg-[var(--muted)]/50 px-3 py-2">Landscape or square works best</li>
                  <li className="rounded-lg bg-[var(--muted)]/50 px-3 py-2">Drag to reorder after upload</li>
                  <li className="rounded-lg bg-[var(--muted)]/50 px-3 py-2">Videos are optional</li>
                </ul>
              </div>
              <PropertyMediaUpload
                propertyId={effectiveId}
                media={media}
                pendingFiles={pendingFiles}
                pendingVideos={pendingVideos}
                onPendingChange={setPendingFiles}
                onPendingVideosChange={setPendingVideos}
                onMediaChange={() => refetch()}
                error={mediaError}
              />
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 px-5 sm:px-6 py-4 border-t border-[var(--border)] bg-[var(--muted)]/20">
          <button
            type="button"
            onClick={onSaveDraft}
            disabled={busy}
            className="text-sm font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)] disabled:opacity-50"
          >
            {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Save as draft'}
          </button>
          <div className="flex gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="px-4 py-2 rounded-xl border border-[var(--border)] text-sm font-bold hover:bg-[var(--muted)] transition-colors"
              >
                Back
              </button>
            )}
            {step < 5 ? (
              <button
                type="button"
                onClick={goNext}
                disabled={createMutation.isPending}
                className="flex items-center gap-2 px-4 py-2 bg-theme-500 text-white rounded-xl text-sm font-bold hover:bg-theme-600 transition-colors disabled:opacity-60"
              >
                {createMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                Next
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : canSubmitForReview ? (
              <button
                type="button"
                onClick={onSubmitReview}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 bg-theme-500 text-white rounded-xl text-sm font-bold hover:bg-theme-600 transition-colors disabled:opacity-60"
              >
                {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                Submit for review
              </button>
            ) : (
              <button
                type="button"
                onClick={onSaveDraft}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 bg-theme-500 text-white rounded-xl text-sm font-bold hover:bg-theme-600 transition-colors disabled:opacity-60"
              >
                {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                Save changes
              </button>
            )}
          </div>
        </div>
      </div>

      <AddAreaDrawer
        open={areaDrawerOpen}
        onClose={() => setAreaDrawerOpen(false)}
        cityId={cityId}
        cityName={selectedCity}
        onCreated={(area) => setValue('area', area.name, { shouldValidate: true })}
      />

      <AddUniversityDrawer
        open={universityDrawerOpen}
        onClose={() => setUniversityDrawerOpen(false)}
        cityId={cityId}
        cityName={selectedCity}
        onCreated={(uni) => {
          const current = Array.isArray(selectedUniversityIds) ? selectedUniversityIds.map(String) : [];
          const id = String(uni.id);
          if (!current.includes(id)) {
            setValue('universityId', [...current, id], { shouldValidate: true });
          }
        }}
      />
    </div>
  );
}
