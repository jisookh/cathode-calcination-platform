from backend.app.services.recommendation import recommend_conditions, target_distance_score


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


def _target():
    RecommendationTarget = _get_schema("RecommendationTarget")
    return RecommendationTarget(
        d50_um=1.0,
        porosity=0.18,
        neck_growth_index=0.6,
    )


def test_recommend_conditions_returns_top_five_sorted_by_score() -> None:
    response = recommend_conditions(
        descriptor=_descriptor(),
        target=_target(),
        temperature_c_values=[700.0, 740.0, 780.0],
        hold_time_h_values=[4.0, 8.0, 12.0],
        oxygen_partial_pressure_atm=0.21,
    )

    assert len(response.recommendations) == 5
    assert [item.rank for item in response.recommendations] == [1, 2, 3, 4, 5]

    scores = [item.score for item in response.recommendations]
    assert scores == sorted(scores)

    for item in response.recommendations:
        assert item.score == target_distance_score(item.prediction, _target())


def test_recommend_conditions_returns_all_candidates_when_fewer_than_five() -> None:
    response = recommend_conditions(
        descriptor=_descriptor(),
        target=_target(),
        temperature_c_values=[720.0, 760.0],
        hold_time_h_values=[4.0, 8.0],
        oxygen_partial_pressure_atm=0.21,
    )

    assert len(response.recommendations) == 4
    assert [item.rank for item in response.recommendations] == [1, 2, 3, 4]


def test_recommend_conditions_is_deterministic() -> None:
    kwargs = {
        "descriptor": _descriptor(),
        "target": _target(),
        "temperature_c_values": [700.0, 740.0, 780.0],
        "hold_time_h_values": [4.0, 8.0, 12.0],
        "oxygen_partial_pressure_atm": 0.21,
    }

    assert recommend_conditions(**kwargs) == recommend_conditions(**kwargs)
