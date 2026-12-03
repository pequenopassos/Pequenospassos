-- Pequenas Partes: categorias e catálogo inicial
-- Execute no SQL Editor do projeto Supabase pequenas-partes.
begin;
insert into public.categories (id,name,description,active) values
('10000000-0000-4000-8000-000000000001','Velas','Velas artesanais e aromáticas',true),
('10000000-0000-4000-8000-000000000002','Kits e presentes','Kits e lembranças para presentear',true),
('10000000-0000-4000-8000-000000000003','Bandejas','Bandejas artesanais e personalizadas',true)
on conflict (id) do update set name=excluded.name, description=excluded.description, active=true;

insert into public.products (id,category_id,name,description,price,image_url,stock,active) values
('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002','Vela na latinha + saquinho de organza','Velinha artesanal em embalagem delicada.',10,'https://pequenopassos.github.io/Pequenospassos/assets/produto-01.jpg',0,true),
('20000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001','Vela Margarida','Uma lembrança delicada com detalhe floral.',6,'https://pequenopassos.github.io/Pequenospassos/assets/produto-02.jpg',0,true),
('20000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000001','Vela na latinha + saquinho','Vela em latinha com embalagem para presente.',7,'https://pequenopassos.github.io/Pequenospassos/assets/produto-03.jpg',0,true),
('20000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000001','Vela na latinha','Uma opção delicada para presentear.',6,'https://pequenopassos.github.io/Pequenospassos/assets/produto-04.jpg',0,true),
('20000000-0000-4000-8000-000000000005','10000000-0000-4000-8000-000000000001','Vela Baby com tag','Vela Baby com tag personalizada.',18,'https://pequenopassos.github.io/Pequenospassos/assets/produto-05.jpg',0,true),
('20000000-0000-4000-8000-000000000006','10000000-0000-4000-8000-000000000001','Vela Baby','Uma vela pequena e especial.',16,'https://pequenopassos.github.io/Pequenospassos/assets/produto-06.jpg',0,true),
('20000000-0000-4000-8000-000000000007','10000000-0000-4000-8000-000000000002','Vela Baby com mini buquê','Vela Baby acompanhada de mini buquê.',18,'https://pequenopassos.github.io/Pequenospassos/assets/produto-07.jpg',0,true),
('20000000-0000-4000-8000-000000000008','10000000-0000-4000-8000-000000000002','Vela Baby + caixinha personalizada','Mini kit aromático em caixinha personalizada.',28,'https://pequenopassos.github.io/Pequenospassos/assets/produto-08.jpg',0,true),
('20000000-0000-4000-8000-000000000009','10000000-0000-4000-8000-000000000002','Vela Baby + saquinho de organza','Vela Baby em saquinho de organza.',20,'https://pequenopassos.github.io/Pequenospassos/assets/produto-09.jpg',0,true),
('20000000-0000-4000-8000-000000000010','10000000-0000-4000-8000-000000000001','Vela Margarida','Vela com inspiração em margaridas.',6,'https://pequenopassos.github.io/Pequenospassos/assets/produto-10.jpg',0,true),
('20000000-0000-4000-8000-000000000011','10000000-0000-4000-8000-000000000001','Vela na latinha + saquinho','Vela na latinha com acabamento para presente.',7,'https://pequenopassos.github.io/Pequenospassos/assets/produto-11.jpg',0,true),
('20000000-0000-4000-8000-000000000012','10000000-0000-4000-8000-000000000001','Vela na latinha','Vela artesanal em latinha.',6,'https://pequenopassos.github.io/Pequenospassos/assets/produto-12.jpg',0,true),
('20000000-0000-4000-8000-000000000013','10000000-0000-4000-8000-000000000001','Vela Baby com tag','Vela Baby com tag.',18,'https://pequenopassos.github.io/Pequenospassos/assets/produto-13.jpg',0,true),
('20000000-0000-4000-8000-000000000014','10000000-0000-4000-8000-000000000001','Vela Baby','Vela Baby artesanal.',16,'https://pequenopassos.github.io/Pequenospassos/assets/produto-14.jpg',0,true),
('20000000-0000-4000-8000-000000000015','10000000-0000-4000-8000-000000000002','Vela Baby + caixinha e mini buquê','Vela Baby com caixinha e mini buquê.',22,'https://pequenopassos.github.io/Pequenospassos/assets/produto-15.jpg',0,true),
('20000000-0000-4000-8000-000000000016','10000000-0000-4000-8000-000000000002','Kit Presença','Kit especial para presentear.',42,'https://pequenopassos.github.io/Pequenospassos/assets/produto-16.jpg',0,true),
('20000000-0000-4000-8000-000000000017','10000000-0000-4000-8000-000000000002','Vela Baby + terço + lacinho','Vela Baby acompanhada de terço e lacinho.',22,'https://pequenopassos.github.io/Pequenospassos/assets/produto-17.jpg',0,true),
('20000000-0000-4000-8000-000000000018','10000000-0000-4000-8000-000000000002','Vela Baby + terço + saquinho de organza','Vela Baby com terço e embalagem de organza.',24,'https://pequenopassos.github.io/Pequenospassos/assets/produto-18.jpg',0,true),
('20000000-0000-4000-8000-000000000019','10000000-0000-4000-8000-000000000002','Vela Baby + lacinho + Divino Espírito Santo','Vela Baby com lacinho e detalhe do Divino Espírito Santo.',22,'https://pequenopassos.github.io/Pequenospassos/assets/produto-19.jpg',0,true),
('20000000-0000-4000-8000-000000000020','10000000-0000-4000-8000-000000000002','Kit Essencial','Kit com design orgânico e minimalista.',80,'https://pequenopassos.github.io/Pequenospassos/assets/produto-20.jpg',0,true),
('20000000-0000-4000-8000-000000000021','10000000-0000-4000-8000-000000000002','Kit Devoção','Kit com bandejas personalizadas.',70,'https://pequenopassos.github.io/Pequenospassos/assets/produto-21.jpg',0,true),
('20000000-0000-4000-8000-000000000022','10000000-0000-4000-8000-000000000002','Kit Singular','Kit pensado para destacar a intenção de presentear.',70,'https://pequenopassos.github.io/Pequenospassos/assets/produto-22.jpg',0,true),
('20000000-0000-4000-8000-000000000023','10000000-0000-4000-8000-000000000003','Bandeja Orgânica Personalizada','Bandeja orgânica personalizada.',30,'https://pequenopassos.github.io/Pequenospassos/assets/produto-23.jpg',0,true),
('20000000-0000-4000-8000-000000000024','10000000-0000-4000-8000-000000000003','Bandeja Oval Personalizada','Bandeja oval em cimento personalizada.',25,null,0,true),
('20000000-0000-4000-8000-000000000025','10000000-0000-4000-8000-000000000002','Kit Corporativo Premium','Kit aromático personalizado para presentear.',100,'https://pequenopassos.github.io/Pequenospassos/assets/produto-23.jpg',0,true),
('20000000-0000-4000-8000-000000000026','10000000-0000-4000-8000-000000000001','Vela Rústica','Vela aromática rústica.',45,'https://pequenopassos.github.io/Pequenospassos/assets/produto-23.jpg',0,true),
('20000000-0000-4000-8000-000000000027','10000000-0000-4000-8000-000000000001','Vela Minimalista','Vela aromática minimalista.',60,'https://pequenopassos.github.io/Pequenospassos/assets/produto-23.jpg',0,true),
('20000000-0000-4000-8000-000000000028','10000000-0000-4000-8000-000000000001','Vela Margarida no Tule','Vela Margarida em embalagem de tule.',12,'https://pequenopassos.github.io/Pequenospassos/assets/produto-23.jpg',0,true)
on conflict (id) do update set category_id=excluded.category_id,name=excluded.name,description=excluded.description,price=excluded.price,image_url=excluded.image_url,active=true;
commit;
