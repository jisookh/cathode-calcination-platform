from backend.app.services.process_map import generate_process_map


def _get_schema(name: str):
    try:
        import backend.app.schemas as schemas

        return getattr(schemas, name)
    except (ImportError, AttributeError):
        import backend.app.schemas.sem as sem_schemas

        return getattr(sem_schemas, name)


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


def test_generate_process_map_returns_every_temperature_hold_time_combination() -> None:
    temperature_values = [720.0, 760.0, 800.0]
    hold_time_values = [4.0, 8.0]

    response = generate_process_map(
        descriptor=_descriptor(),
        temperature_c_values=temperature_values,
        hold_time_h_values=hold_time_values,
        oxygen_partial_pressure_atm=0.21,
    )

    assert len(response.grid) == len(temperature_values) * len(hold_time_values)
    assert [
        (cell.condition.temperature_c, cell.condition.hold_time_h)
        for cell in response.grid
    ] == [
        (720.0, 4.0),
        (720.0, 8.0),
        (760.0, 4.0),
        (760.0, 8.0),
        (800.0, 4.0),
        (800.0, 8.0),
    ]


def test_generate_process_map_is_deterministic() -> None:
    kwargs = {
        "descriptor": _descriptor(),
        "temperature_c_values": [720.0, 760.0],
        "hold_time_h_values": [4.0, 8.0],
        "oxygen_partial_pressure_atm": 0.21,
    }

    assert generate_process_map(**kwargs) == generate_process_map(**kwargs)
