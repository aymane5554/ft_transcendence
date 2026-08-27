from typing import Optional
import datetime
import decimal
import enum
import uuid

from sqlalchemy import BigInteger, Boolean, CheckConstraint, Date, DateTime, Enum, ForeignKeyConstraint, Integer, Numeric, PrimaryKeyConstraint, String, Text, Time, UniqueConstraint, Uuid, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

class Base(DeclarativeBase):
    pass


class GuardType(str, enum.Enum):
    JOUR = 'JOUR'
    NUIT = 'NUIT'
    _24_HEURES = '24_HEURES'


class Products(Base):
    __tablename__ = 'products'
    __table_args__ = (
        PrimaryKeyConstraint('pr_id', name='products_pkey'),
        UniqueConstraint('name', name='products_name_key')
    )

    pr_id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    name: Mapped[str] = mapped_column(String, nullable=False)
    ppm_price: Mapped[decimal.Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    form: Mapped[Optional[str]] = mapped_column(String)
    dosage: Mapped[Optional[str]] = mapped_column(String)
    manufacturer: Mapped[Optional[str]] = mapped_column(String)
    amm_number: Mapped[Optional[int]] = mapped_column(BigInteger)
    tableau: Mapped[Optional[str]] = mapped_column(String(1))
    is_reimbursable: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    code_tarif_reference: Mapped[Optional[str]] = mapped_column(String)
    base_remboursement: Mapped[Optional[decimal.Decimal]] = mapped_column(Numeric(10, 2))
    verified: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    category: Mapped[Optional[str]] = mapped_column(String)

    listed_products: Mapped[list['ListedProducts']] = relationship('ListedProducts', back_populates='pr')


class Users(Base):
    __tablename__ = 'users'
    __table_args__ = (
        PrimaryKeyConstraint('user_id', name='users_pkey'),
        UniqueConstraint('email', name='users_email_key'),
        UniqueConstraint('phone', name='users_phone_key')
    )

    user_id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    first_name: Mapped[str] = mapped_column(String, nullable=False)
    last_name: Mapped[str] = mapped_column(String, nullable=False)
    phone: Mapped[str] = mapped_column(String, nullable=False)
    email: Mapped[str] = mapped_column(String, nullable=False)
    password: Mapped[str] = mapped_column(String, nullable=False)
    role: Mapped[Optional[str]] = mapped_column(String, server_default=text("'client'::character varying"))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    conversations_ph: Mapped[list['Conversations']] = relationship('Conversations', foreign_keys='[Conversations.ph_id]', back_populates='ph')
    conversations_user: Mapped[list['Conversations']] = relationship('Conversations', foreign_keys='[Conversations.user_id]', back_populates='user')
    pharmacies: Mapped[Optional['Pharmacies']] = relationship('Pharmacies', uselist=False, back_populates='user')
    messages_receiver: Mapped[list['Messages']] = relationship('Messages', foreign_keys='[Messages.receiver_id]', back_populates='receiver')
    messages_sender: Mapped[list['Messages']] = relationship('Messages', foreign_keys='[Messages.sender_id]', back_populates='sender')


class Conversations(Base):
    __tablename__ = 'conversations'
    __table_args__ = (
        ForeignKeyConstraint(['ph_id'], ['users.user_id'], name='conversations_ph_id_fkey'),
        ForeignKeyConstraint(['user_id'], ['users.user_id'], name='conversations_user_id_fkey'),
        PrimaryKeyConstraint('conv_id', name='conversations_pkey')
    )

    conv_id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    user_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    ph_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))
    updated_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    ph: Mapped[Optional['Users']] = relationship('Users', foreign_keys=[ph_id], back_populates='conversations_ph')
    user: Mapped[Optional['Users']] = relationship('Users', foreign_keys=[user_id], back_populates='conversations_user')
    messages: Mapped[list['Messages']] = relationship('Messages', back_populates='conv')


class Pharmacies(Base):
    __tablename__ = 'pharmacies'
    __table_args__ = (
        ForeignKeyConstraint(['user_id'], ['users.user_id'], name='pharmacies_user_id_fkey'),
        PrimaryKeyConstraint('ph_id', name='pharmacies_pkey'),
        UniqueConstraint('inpe', name='pharmacies_inpe_key'),
        UniqueConstraint('rc', name='pharmacies_rc_key'),
        UniqueConstraint('user_id', name='pharmacies_user_id_key')
    )

    ph_id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    name: Mapped[str] = mapped_column(String, nullable=False)
    phone: Mapped[str] = mapped_column(String, nullable=False)
    views: Mapped[int] = mapped_column(Integer, nullable=False, server_default=text('0'))
    inpe: Mapped[Optional[str]] = mapped_column(String)
    rc: Mapped[Optional[str]] = mapped_column(String)
    patente: Mapped[Optional[str]] = mapped_column(String)
    user_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    longitude: Mapped[Optional[decimal.Decimal]] = mapped_column(Numeric(9, 6))
    latitude: Mapped[Optional[decimal.Decimal]] = mapped_column(Numeric(9, 6))
    region: Mapped[Optional[str]] = mapped_column(String)
    city: Mapped[Optional[str]] = mapped_column(String)
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    user: Mapped[Optional['Users']] = relationship('Users', back_populates='pharmacies')
    listed_products: Mapped[list['ListedProducts']] = relationship('ListedProducts', back_populates='ph')
    pharmacy_guards: Mapped[list['PharmacyGuards']] = relationship('PharmacyGuards', back_populates='ph')
    pharmacy_standard_hours: Mapped[list['PharmacyStandardHours']] = relationship('PharmacyStandardHours', back_populates='ph')


class ListedProducts(Base):
    __tablename__ = 'listed_products'
    __table_args__ = (
        ForeignKeyConstraint(['ph_id'], ['pharmacies.ph_id'], name='listed_products_ph_id_fkey'),
        ForeignKeyConstraint(['pr_id'], ['products.pr_id'], name='listed_products_pr_id_fkey'),
        PrimaryKeyConstraint('id', name='listed_products_pkey'),
        UniqueConstraint('ph_id', 'pr_id', name='listed_products_ph_id_pr_id_key')
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    ph_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    pr_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    in_stock: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    quantity: Mapped[Optional[int]] = mapped_column(Integer, server_default=text('0'))

    ph: Mapped[Optional['Pharmacies']] = relationship('Pharmacies', back_populates='listed_products')
    pr: Mapped[Optional['Products']] = relationship('Products', back_populates='listed_products')


class Messages(Base):
    __tablename__ = 'messages'
    __table_args__ = (
        ForeignKeyConstraint(['conv_id'], ['conversations.conv_id'], name='messages_conv_id_fkey'),
        ForeignKeyConstraint(['receiver_id'], ['users.user_id'], name='messages_receiver_id_fkey'),
        ForeignKeyConstraint(['sender_id'], ['users.user_id'], name='messages_sender_id_fkey'),
        PrimaryKeyConstraint('ms_id', name='messages_pkey')
    )

    ms_id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    msg: Mapped[str] = mapped_column(Text, nullable=False)
    conv_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    sender_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    receiver_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    sender_role: Mapped[Optional[str]] = mapped_column(String)
    msg_type: Mapped[Optional[str]] = mapped_column(String, server_default=text("'chat'::character varying"))
    is_read: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    conv: Mapped[Optional['Conversations']] = relationship('Conversations', back_populates='messages')
    receiver: Mapped[Optional['Users']] = relationship('Users', foreign_keys=[receiver_id], back_populates='messages_receiver')
    sender: Mapped[Optional['Users']] = relationship('Users', foreign_keys=[sender_id], back_populates='messages_sender')


class PharmacyGuards(Base):
    __tablename__ = 'pharmacy_guards'
    __table_args__ = (
        ForeignKeyConstraint(['ph_id'], ['pharmacies.ph_id'], name='pharmacy_guards_ph_id_fkey'),
        PrimaryKeyConstraint('id', name='pharmacy_guards_pkey'),
        UniqueConstraint('ph_id', 'guard_date', name='pharmacy_guards_ph_id_guard_date_key')
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    guard_date: Mapped[datetime.date] = mapped_column(Date, nullable=False)
    type: Mapped[GuardType] = mapped_column(Enum(GuardType, values_callable=lambda cls: [member.value for member in cls], name='guard_type'), nullable=False)
    ph_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)

    ph: Mapped[Optional['Pharmacies']] = relationship('Pharmacies', back_populates='pharmacy_guards')


class PharmacyStandardHours(Base):
    __tablename__ = 'pharmacy_standard_hours'
    __table_args__ = (
        CheckConstraint('day_of_week >= 0 AND day_of_week <= 6', name='pharmacy_standard_hours_day_of_week_check'),
        ForeignKeyConstraint(['ph_id'], ['pharmacies.ph_id'], name='pharmacy_standard_hours_ph_id_fkey'),
        PrimaryKeyConstraint('id', name='pharmacy_standard_hours_pkey'),
        UniqueConstraint('ph_id', 'day_of_week', name='pharmacy_standard_hours_ph_id_day_of_week_key')
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    day_of_week: Mapped[int] = mapped_column(Integer, nullable=False)
    open_time: Mapped[datetime.time] = mapped_column(Time, nullable=False)
    close_time: Mapped[datetime.time] = mapped_column(Time, nullable=False)
    ph_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)

    ph: Mapped[Optional['Pharmacies']] = relationship('Pharmacies', back_populates='pharmacy_standard_hours')
