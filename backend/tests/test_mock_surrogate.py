from backend.app.services.mock_surrogate import predict_microstructure


def _get_schema(name: str):
    try:
        import backend.app.schemas as schemas

        return getattr(schemas, name)
    except (ImportError, AttributeError):
        try:
            import backend.app.schemas.sem as sem_schemas

            return getattr(sem_schemas, name)
        except AttributeError:
            import backend.app.schemas.prediction as prediction_schemas

            return getattr(prediction_schemas, name)


def _descriptor():
    SemDescriptor = _get_schema("SemDescriptor")
    return SemDescriptor(
        lot_id="LOT-001",
        material_family="NCM",
        d10_um=0.4,
        d50_um=0.8,
        d90_um=1.4,
        grain_size_distribution_width=1.25,
        porosity=0.22,
        pore_size_proxy_um=0.18,
        neck_density=0.35,
        aspect_ratio=1.2,
        roundness=0.78,
        agglomeration_index=0.45,
        surface_roughness_proxy=0.62,
        surface_area_proxy=1.0,
        confidence=0.74,
    )


def _condition(temperature_c: float, hold_time_h: float):
    CalcinationCondition = _get_schema("CalcinationCondition")
    return CalcinationCondition(
        temperature_c=temperature_c,
        hold_time_h=hold_time_h,
        oxygen_partial_pressure_atm=0.21,
    )


def test_predict_microstructure_is_deterministic() -> None:
    descriptor = _descriptor()
    condition = _condition(780.0, 8.0)

    assert predict_microstructure(descriptor, condition) == predict_microstructure(descriptor, condition)


def test_higher_temperature_increases_d50_and_growth_metrics() -> None:
    descriptor = _descriptor()
    low = predict_microstructure(descriptor, _condition(720.0, 8.0))
    high = predict_microstructure(descriptor, _condition(820.0, 8.0))

    assert high.predicted_d50_um > low.predicted_d50_um
    assert high.predicted_porosity < low.predicted_porosity
    assert high.neck_growth_index > low.neck_growth_index
    assert high.surface_area_proxy < low.surface_area_proxy


def test_longer_hold_time_increases_d50_and_growth_metrics() -> None:
    descriptor = _descriptor()
    short = predict_microstructure(descriptor, _condition(780.0, 4.0))
    long = predict_microstructure(descriptor, _condition(780.0, 12.0))

    assert long.predicted_d50_um > short.predicted_d50_um
    assert long.predicted_porosity < short.predicted_porosity
    assert long.neck_growth_index > short.neck_growth_index
    assert long.surface_area_proxy < short.surface_area_proxy
